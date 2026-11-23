import express from 'express';
import { Hire } from '../models/Hire.js';
import { MistriProfile } from '../models/MistriProfile.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// GET /api/hires/my-hires (Retrieves hires where user is customer or mistri/agent)
router.get('/my-hires', requireAuth, async (req, res) => {
  try {
    let query = { hiddenByUsers: { $ne: req.user._id } };
    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    } else if (req.user.role === 'mistri' || req.user.role === 'agent') {
      const mistriProfile = await MistriProfile.findOne({ user: req.user._id });
      query.$and = [
        { hiddenByUsers: { $ne: req.user._id } },
        {
          $or: [
            { mistri: mistriProfile ? mistriProfile._id : null },
            { 'applicants.user': req.user._id },
          ],
        },
      ];
      delete query.hiddenByUsers;
    } else if (req.user.role === 'admin') {
      query = {};
    }

    const hires = await Hire.find(query).sort({ createdAt: -1 }).lean();

    // Strict Privacy filter: Direct phone numbers are strictly admin-only!
    const isAdmin = req.user.role === 'admin';
    const sanitized = hires.map((h) => {
      return {
        ...h,
        mistriPhone: isAdmin ? h.mistriPhone : null,
        customerPhone: isAdmin ? h.customerPhone : null,
        applicants: (h.applicants || []).map((a) => ({
          _id: a._id,
          name: a.name,
          note: a.note,
          appliedAt: a.appliedAt,
          phone: isAdmin ? a.phone : null,
        })),
      };
    });

    res.json(sanitized);
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve your hires.' });
  }
});

// POST /api/hires/post-job (Customer posts an open job/requirement for mistris/sordars to apply)
router.post('/post-job', requireAuth, async (req, res) => {
  try {
    const { category, location, scheduledDate, scheduledShift, agreedRate, workDescription, isUrgent, isTeamRequest, requestedTeamSize } = req.body;
    if (!category || !location || !workDescription) {
      return res.status(400).json({ message: 'ক্যাটাগরি, কাজের এলাকা এবং কাজের বিবরণ আবশ্যক।' });
    }

    const hire = await Hire.create({
      customer: req.user._id,
      customerName: req.user.name || 'সম্মানিত গ্রাহক',
      customerPhone: req.user.phone || '',
      customerEmail: req.user.email || '',
      mistri: null,
      mistriName: 'খোলা কাজের আবেদন (Waiting List)',
      mistriPhone: '',
      category,
      scheduledDate: scheduledDate || new Date().toISOString().split('T')[0],
      scheduledShift: scheduledShift || 'Full Day (8 AM - 5 PM)',
      agreedRate: Number(agreedRate) || 800,
      rateType: 'daily',
      location: location.trim(),
      workDescription: workDescription.trim(),
      isUrgent: Boolean(isUrgent),
      isTeamRequest: Boolean(isTeamRequest),
      requestedTeamSize: Number(requestedTeamSize) || 1,
      status: 'waiting',
      actionTaken: 'Waiting for Mistri Applications',
      applicants: [],
    });

    res.status(201).json({
      message: 'আপনার কাজের রিকোয়েস্ট সফলভাবে পোস্ট করা হয়েছে! মিস্ত্রিরা আবেদন করলে আপনি দেখতে পারবেন।',
      hire,
    });
  } catch (error) {
    console.error('Post job error:', error);
    res.status(500).json({ message: 'কাজ পোস্ট করতে সমস্যা হয়েছে।' });
  }
});

// PATCH /api/hires/:id/complete (Customer or Admin marks work as completed and submits rating)
router.patch('/:id/complete', requireAuth, async (req, res) => {
  try {
    const { rating = 5, review = '' } = req.body;
    const isCustomerOrAdmin = req.user.role === 'admin' 
      ? { _id: req.params.id }
      : { _id: req.params.id, customer: req.user._id };

    const hire = await Hire.findOne(isCustomerOrAdmin);
    if (!hire) {
      return res.status(404).json({ message: 'বুকিং রেকর্ড পাওয়া যায়নি।' });
    }

    hire.status = 'completed';
    hire.actionTaken = 'Work Completed & Rated by Customer';
    hire.completedAt = new Date();
    hire.completionRating = Number(rating) || 5;
    hire.completionReview = (review || '').trim();
    await hire.save();

    // Update mistri rating if assigned
    if (hire.mistri) {
      const mistri = await MistriProfile.findById(hire.mistri);
      if (mistri) {
        const curR = mistri.rating || 5;
        const curC = mistri.reviewsCount || 0;
        const newC = curC + 1;
        const newR = Number(((curR * curC + Number(rating)) / newC).toFixed(1));
        mistri.rating = Math.min(5, Math.max(1, newR));
        mistri.reviewsCount = newC;
        await mistri.save();
      }
    }

    res.json({ message: 'কাজটি সফলভাবে সম্পন্ন হয়েছে এবং রেটিং গৃহীত হয়েছে। ধন্যবাদ!', hire });
  } catch (error) {
    console.error('Complete hire error:', error);
    res.status(500).json({ message: 'কাজটি সম্পন্ন করতে সমস্যা হয়েছে।' });
  }
});

// PATCH /api/hires/:id/cancel (Customer cancels their waiting booking)
router.patch('/:id/cancel', requireAuth, async (req, res) => {
  try {
    const hire = await Hire.findOne({ _id: req.params.id, customer: req.user._id });
    if (!hire) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    if (hire.status !== 'waiting') {
      return res.status(400).json({ message: 'শুধুমাত্র অপেক্ষমান বুকিং বাতিল করা সম্ভব।' });
    }
    hire.status = 'cancelled';
    hire.actionTaken = 'Cancelled by Customer';
    await hire.save();
    res.json({ message: 'বুকিং সফলভাবে বাতিল করা হয়েছে।', hire });
  } catch (error) {
    res.status(500).json({ message: 'বুকিং বাতিল করতে সমস্যা হয়েছে।' });
  }
});

// DELETE /api/hires/:id (User removes/hides booking from their own screen - Database & Admin Portal stay 100% intact)
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const mistriProfile = await MistriProfile.findOne({ user: req.user._id });
    const hire = await Hire.findOne({
      _id: req.params.id,
      $or: [
        { customer: req.user._id },
        { mistri: mistriProfile ? mistriProfile._id : null },
      ],
    });

    if (!hire) {
      return res.status(404).json({ message: 'বুকিং রেকর্ড পাওয়া যায়নি।' });
    }

    // Do NOT delete from database. Only hide from this user's view.
    // Database record and Admin portal will preserve the full history permanently.
    if (!hire.hiddenByUsers) {
      hire.hiddenByUsers = [];
    }
    const userIdStr = req.user._id.toString();
    const alreadyHidden = hire.hiddenByUsers.some((u) => u.toString() === userIdStr);
    if (!alreadyHidden) {
      hire.hiddenByUsers.push(req.user._id);
      await hire.save();
    }

    res.json({ message: 'বুকিংটি আপনার অ্যাপ স্ক্রিন থেকে সরানো হয়েছে।' });
  } catch (error) {
    res.status(500).json({ message: 'বুকিং সরাতে সমস্যা হয়েছে।' });
  }
});

export default router;
