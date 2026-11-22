import express from 'express';
import { Hire } from '../models/Hire.js';
import { MistriProfile } from '../models/MistriProfile.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// GET /api/hires/my-hires (Retrieves hires where user is customer or mistri/agent)
router.get('/my-hires', requireAuth, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    } else if (req.user.role === 'mistri' || req.user.role === 'agent') {
      const mistriProfile = await MistriProfile.findOne({ user: req.user._id });
      query.$or = [
        { mistri: mistriProfile ? mistriProfile._id : null },
        { 'applicants.user': req.user._id },
      ];
    } else if (req.user.role === 'admin') {
      query = {};
    }

    const hires = await Hire.find(query).sort({ createdAt: -1 }).lean();

    // Strict Privacy filter: Phone numbers are strictly admin-only!
    // Neither mistri nor client can view each other's direct phone number in booking lists.
    const isAdmin = req.user.role === 'admin';
    const sanitized = hires.map((h) => {
      return {
        ...h,
        mistriPhone: isAdmin ? h.mistriPhone : null,
        customerPhone: isAdmin ? h.customerPhone : null,
      };
    });

    res.json(sanitized);
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve your hires.' });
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

// DELETE /api/hires/:id (Customer or Mistri removes a booking record from their list)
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

    await Hire.findByIdAndDelete(req.params.id);
    res.json({ message: 'বুকিং রেকর্ড সফলভাবে মুছে ফেলা হয়েছে।' });
  } catch (error) {
    res.status(500).json({ message: 'বুকিং মুছতে সমস্যা হয়েছে।' });
  }
});

export default router;
