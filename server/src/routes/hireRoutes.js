import express from 'express';
import { Hire } from '../models/Hire.js';
import { User } from '../models/User.js';
import { MistriProfile } from '../models/MistriProfile.js';
import { AvailabilityPost } from '../models/AvailabilityPost.js';
import { requireAuth } from '../middleware/auth.js';
import { sendPushNotification } from '../services/pushNotificationService.js';

const router = express.Router();

// Helper: Auto-expire past waiting bookings if scheduledDate has passed
const autoExpirePastBookings = async () => {
  try {
    const todayStr = new Date().toISOString().split('T')[0];
    await Hire.updateMany(
      {
        status: 'waiting',
        scheduledDate: { $lt: todayStr },
      },
      {
        status: 'not_approved',
        actionTaken: 'সময়সীমা অতিক্রান্ত হওয়ায় স্বয়ংক্রিয়ভাবে অনুমোদিত হয়নি (Auto-expired)',
      }
    );
  } catch (err) {
    console.error('[Auto-expire error]:', err.message);
  }
};

// GET /api/hires/my-hires (Retrieves hires for customer or mistri with 1-month retention in app)
router.get('/my-hires', requireAuth, async (req, res) => {
  try {
    // 1. Run auto-expiration for unaccepted past bookings
    await autoExpirePastBookings();

    const isAdmin = req.user.role === 'admin';
    let query = { hiddenByUsers: { $nin: [req.user._id] } };

    // 2. 1-Month retention: Mobile app users only see data from the last 30 days
    if (!isAdmin) {
      const oneMonthAgo = new Date();
      oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);
      query.createdAt = { $gte: oneMonthAgo };
    }

    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    } else if (req.user.role === 'agent') {
      // Area Manager / Sordar sees their team mistri bookings + direct applications + team requests
      const teamMistris = await MistriProfile.find({ agent: req.user._id }).select('_id');
      const teamMistriIds = teamMistris.map((m) => m._id);
      const ownProfile = await MistriProfile.findOne({ user: req.user._id });
      if (ownProfile) teamMistriIds.push(ownProfile._id);

      query.$or = [
        { mistri: { $in: teamMistriIds } },
        { 'applicants.user': req.user._id },
        { isTeamRequest: true },
      ];
    } else if (req.user.role === 'mistri') {
      const mistriProfile = await MistriProfile.findOne({ user: req.user._id });
      query.$or = [
        { mistri: mistriProfile ? mistriProfile._id : null },
        { 'applicants.user': req.user._id },
      ];
    } else if (isAdmin) {
      query = {};
    }

    const hires = await Hire.find(query).sort({ createdAt: -1 }).lean();

    // Strict Privacy filter: Direct phone numbers are strictly admin-only!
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
    console.error('Fetch my-hires error:', error);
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

    // Alert mistris in that category/area via push notifications
    (async () => {
      try {
        const areaRegex = new RegExp(location.trim(), 'i');
        const relevantMistris = await MistriProfile.find({
          category,
          $or: [
            { 'location.area': areaRegex },
            { 'location.city': areaRegex },
            { 'location.address': areaRegex },
          ],
        }).populate('user', 'pushToken name').limit(15);

        for (const m of relevantMistris) {
          if (m.user && m.user.pushToken) {
            sendPushNotification({
              pushToken: m.user.pushToken,
              title: '💼 নতুন উন্মুক্ত কাজের রিকোয়েস্ট!',
              body: `${location} এলাকায় ${category} কাজের রিকোয়েস্ট এসেছে। দৈনিক মজুরি ৳${agreedRate}। দ্রুত কাজের বোর্ডে আবেদন করুন!`,
              data: { hireId: hire._id, type: 'open_job' },
            }).catch(() => {});
          }
        }
      } catch (err) {
        console.error('Job alert push notification error:', err);
      }
    })();

    res.status(201).json({
      message: 'আপনার কাজের রিকোয়েস্ট সফলভাবে পোস্ট করা হয়েছে! মিস্ত্রিরা আবেদন করলে আপনি দেখতে পারবেন।',
      hire,
    });
  } catch (error) {
    console.error('Post job error:', error);
    res.status(500).json({ message: 'কাজ পোস্ট করতে সমস্যা হয়েছে।' });
  }
});

// PATCH /api/hires/:id/status (Confirm, Reject, or Update status by Admin or Assigned Mistri)
router.patch('/:id/status', requireAuth, async (req, res) => {
  try {
    const { status, adminNotes, assignedMistriId } = req.body;
    const isAdmin = req.user.role === 'admin';
    const mistriProfile = await MistriProfile.findOne({ user: req.user._id });

    // Find the hire
    const hire = await Hire.findById(req.params.id);
    if (!hire) {
      return res.status(404).json({ message: 'বুকিং রেকর্ড পাওয়া যায়নি।' });
    }

    // Permission check: Admin or assigned Mistri
    const isAssignedMistri = mistriProfile && hire.mistri && hire.mistri.toString() === mistriProfile._id.toString();
    if (!isAdmin && !isAssignedMistri) {
      return res.status(403).json({ message: 'এই বুকিংয়ের স্ট্যাটাস পরিবর্তনের অনুমতি আপনার নেই।' });
    }

    if (status) hire.status = status;
    if (adminNotes !== undefined) hire.adminNotes = adminNotes;

    if (status === 'confirmed') {
      hire.actionTaken = isAdmin ? 'Confirmed by Admin Call' : 'Confirmed by Mistri';
    } else if (status === 'rejected' || status === 'not_approved') {
      hire.actionTaken = 'Rejected / Not Approved';
    } else if (status === 'in_progress') {
      hire.actionTaken = 'Work in progress';
    } else if (status === 'completed') {
      hire.actionTaken = 'Work Completed';
      hire.completedAt = new Date();
    }

    if (assignedMistriId) {
      const mistri = await MistriProfile.findById(assignedMistriId);
      if (mistri) {
        hire.mistri = mistri._id;
        hire.mistriName = mistri.name;
        hire.mistriPhone = mistri.phone;
      }
    }

    await hire.save();

    // Trigger Free Push Notifications
    try {
      // 1. Notify Customer on Confirmation / Status Change
      if (hire.customer) {
        const customerUser = await User.findById(hire.customer);
        if (customerUser && customerUser.pushToken) {
          let notifTitle = 'Mistri_Q: বুকিং আপডেট';
          let notifBody = 'আপনার বুকিংয়ের বর্তমান অবস্থা আপডেট হয়েছে।';

          if (status === 'confirmed') {
            notifTitle = 'Mistri_Q: আপনার বুকিংটি নিশ্চিত করা হয়েছে! ✅';
            notifBody = `আপনার বুকিং নিশ্চিত হয়েছে। কারিগর: ${hire.mistriName || 'দক্ষ কারিগর'} নির্দিষ্ট তারিখে উপস্থিত থাকবেন।`;
          } else if (status === 'in_progress') {
            notifTitle = 'Mistri_Q: কাজ চলমান 🔨';
            notifBody = 'আপনার বুকিংয়ের কাজটি বর্তমানে চলমান অবস্থায় রয়েছে।';
          } else if (status === 'completed') {
            notifTitle = 'Mistri_Q: কাজ সম্পন্ন হয়েছে! 🎉';
            notifBody = 'আপনার কাজটি সম্পন্ন হয়েছে। অনুগ্রহ করে কারিগরকে রেটিং প্রদান করুন।';
          } else if (status === 'rejected' || status === 'not_approved') {
            notifTitle = 'Mistri_Q: বুকিং আপডেট';
            notifBody = 'দুঃখিত, এই সময়ে কোনো কারিগর উপলব্ধ না থাকায় বুকিংটি অনুমোদিত হয়নি।';
          }

          sendPushNotification({
            to: customerUser.pushToken,
            title: notifTitle,
            body: notifBody,
            data: { hireId: String(hire._id), status },
          });
        }
      }

      // 2. Notify Mistri (when confirmed) & Auto-dismiss availability post for same date
      if (status === 'confirmed' && hire.mistri) {
        try {
          await AvailabilityPost.updateMany(
            {
              mistri: hire.mistri,
              date: hire.scheduledDate,
              status: 'active',
            },
            { status: 'booked' }
          );
        } catch (postErr) {
          // ignore
        }

        const assignedMistri = await MistriProfile.findById(hire.mistri);
        if (assignedMistri && assignedMistri.user) {
          const mistriUser = await User.findById(assignedMistri.user);
          if (mistriUser && mistriUser.pushToken) {
            sendPushNotification({
              to: mistriUser.pushToken,
              title: 'Mistri_Q: নতুন কাজ বরাদ্দ হয়েছে! 🔨',
              body: `আপনার জন্য একটি কাজ নিশ্চিত করা হয়েছে। এলাকা: ${hire.location || 'ঢাকা'}, শিফট: ${hire.scheduledShift || 'Full Day'}।`,
              data: { hireId: String(hire._id), status: 'confirmed' },
            });
          }
        }
      }
    } catch (pushErr) {
      console.error('[Push Notification Trigger Failed]:', pushErr.message);
    }

    res.json({ message: 'বুকিং স্ট্যাটাস সফলভাবে আপডেট হয়েছে।', hire });
  } catch (error) {
    console.error('Update hire status error:', error);
    res.status(500).json({ message: 'বুকিং স্ট্যাটাস পরিবর্তন করতে সমস্যা হয়েছে।' });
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

    // Update mistri rating & reviewCount automatically in MistriProfile
    if (hire.mistri) {
      const mistri = await MistriProfile.findById(hire.mistri);
      if (mistri) {
        const currentRating = mistri.rating || 5;
        const currentCount = Number(mistri.reviewCount || mistri.reviewsCount || 0);
        const newCount = currentCount + 1;
        const newRating = Number(((currentRating * currentCount + Number(rating)) / newCount).toFixed(1));

        mistri.rating = Math.min(5, Math.max(1, newRating));
        mistri.reviewCount = newCount;
        mistri.reviewsCount = newCount;
        mistri.totalHires = (mistri.totalHires || 0) + 1;
        await mistri.save();

        // Push notification to mistri informing them of the review and rating!
        if (mistri.user) {
          const mistriUser = await User.findById(mistri.user);
          if (mistriUser && mistriUser.pushToken) {
            sendPushNotification({
              to: mistriUser.pushToken,
              title: 'Mistri_Q: কাজ সম্পন্ন ও রেটিং পেয়েছেন! ⭐',
              body: `${hire.customerName || 'গ্রাহক'} আপনার কাজের জন্য ${rating}★ রেটিং দিয়েছেন: "${(review || 'চমৎকার কাজ').slice(0, 45)}"`,
              data: { hireId: String(hire._id), rating: Number(rating) },
            });
          }
        }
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
        { 'applicants.user': req.user._id },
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
    console.error('Delete hire error:', error);
    res.status(500).json({ message: 'বুকিং সরাতে সমস্যা হয়েছে।' });
  }
});

export default router;
