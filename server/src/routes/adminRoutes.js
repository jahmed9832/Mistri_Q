import express from 'express';
import { Hire } from '../models/Hire.js';
import { User } from '../models/User.js';
import { MistriProfile } from '../models/MistriProfile.js';
import { SystemConfig } from '../models/SystemConfig.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Require strict Super Admin for all admin routes (jahmed9832@gmail.com only)
router.use(requireAuth, requireAdmin);

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const totalMistris = await MistriProfile.countDocuments();
    const totalHires = await Hire.countDocuments();
    
    // Aggregation for categories
    const hiresByCategory = await Hire.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, totalRevenue: { $sum: '$agreedRate' } } },
      { $sort: { count: -1 } },
    ]);

    // Recent 5 hires
    const recentHires = await Hire.find()
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalUsers,
      totalCustomers,
      totalMistris,
      totalHires,
      hiresByCategory,
      recentHires,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch admin stats.' });
  }
});

// GET /api/admin/hires
// Shows every single hire event: who hired whom, date, phone, rate, status
router.get('/hires', async (req, res) => {
  try {
    const hires = await Hire.find()
      .sort({ createdAt: -1 })
      .populate('customer', 'name email phone avatar')
      .populate('mistri', 'name category phone location rating avatar');

    res.json(hires);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch hires list.' });
  }
});

// PATCH /api/admin/hires/:id/status
router.patch('/hires/:id/status', async (req, res) => {
  try {
    const { status, adminNotes, assignedMistriId } = req.body;
    const updateData = {};
    if (status) updateData.status = status;
    if (adminNotes !== undefined) updateData.adminNotes = adminNotes;

    if (status === 'confirmed') {
      updateData.actionTaken = 'Confirmed by Admin Call';
    } else if (status === 'rejected') {
      updateData.actionTaken = 'Rejected by Admin (Client may try another)';
    }

    if (assignedMistriId) {
      const mistri = await MistriProfile.findById(assignedMistriId);
      if (mistri) {
        updateData.mistri = mistri._id;
        updateData.mistriName = mistri.name;
        updateData.mistriPhone = mistri.phone;
      }
    }

    const hire = await Hire.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    if (!hire) {
      return res.status(404).json({ message: 'Hire record not found.' });
    }
    res.json({ message: 'Hire status updated.', hire });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update hire status.' });
  }
});

// DELETE /api/admin/hires/:id
router.delete('/hires/:id', async (req, res) => {
  try {
    const hire = await Hire.findByIdAndDelete(req.params.id);
    if (!hire) {
      return res.status(404).json({ message: 'Hire record not found.' });
    }
    res.json({ message: 'Hire record deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete hire record.' });
  }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users.' });
  }
});

// PATCH /api/admin/users/:id/toggle-block (Admin blocks or unblocks any account)
router.patch('/users/:id/toggle-block', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (user.email.toLowerCase() === (process.env.ADMIN_EMAIL || 'jahmed9832@gmail.com').toLowerCase()) {
      return res.status(400).json({ message: 'সুপার অ্যাডমিন অ্যাকাউন্ট ব্লক করা সম্ভব নয়।' });
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.json({
      message: user.isBlocked ? 'অ্যাকাউন্ট সফলভাবে ব্লক করা হয়েছে।' : 'অ্যাকাউন্ট আনব্লক করা হয়েছে।',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isBlocked: user.isBlocked,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to toggle block status.' });
  }
});

// DELETE /api/admin/users/:id (Admin deletes any account permanently)
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (user.email.toLowerCase() === (process.env.ADMIN_EMAIL || 'jahmed9832@gmail.com').toLowerCase()) {
      return res.status(400).json({ message: 'সুপার অ্যাডমিন অ্যাকাউন্ট মুছে ফেলা সম্ভব নয়।' });
    }

    // If user is a mistri or agent, also remove their MistriProfile
    await MistriProfile.deleteMany({ user: user._id });

    // Remove the user
    await User.findByIdAndDelete(req.params.id);

    res.json({ message: 'অ্যাকাউন্ট সফলভাবে মুছে ফেলা হয়েছে।' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete user account.' });
  }
});

// GET /api/admin/mistris
router.get('/mistris', async (req, res) => {
  try {
    const mistris = await MistriProfile.find().sort({ createdAt: -1 });
    res.json(mistris);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch mistris list.' });
  }
});

// PUT /api/admin/mistris/:id (Admin updates any mistri profile info)
router.put('/mistris/:id', async (req, res) => {
  try {
    const mistri = await MistriProfile.findById(req.params.id);
    if (!mistri) {
      return res.status(404).json({ message: 'Mistri not found.' });
    }

    const {
      name,
      phone,
      category,
      dailyRate,
      hourlyRate,
      experienceYears,
      area,
      city,
      skills,
      bio,
      isVerified,
      isAvailable,
      rating,
    } = req.body;

    if (name) mistri.name = name.trim();
    if (phone) mistri.phone = phone.trim();
    if (category) mistri.category = category;
    if (dailyRate !== undefined) mistri.dailyRate = Number(dailyRate);
    if (hourlyRate !== undefined) mistri.hourlyRate = Number(hourlyRate);
    if (experienceYears !== undefined) mistri.experienceYears = Number(experienceYears);
    if (bio !== undefined) mistri.bio = bio;
    if (isVerified !== undefined) mistri.isVerified = Boolean(isVerified);
    if (isAvailable !== undefined) mistri.isAvailable = Boolean(isAvailable);
    if (rating !== undefined) mistri.rating = Number(rating);

    if (area || city) {
      mistri.location = {
        city: city || mistri.location?.city || 'Dhaka',
        area: area || mistri.location?.area || 'Mirpur',
        coordinates: mistri.location?.coordinates || { lat: 23.8103, lng: 90.4125 },
      };
    }

    if (skills) {
      mistri.skills = Array.isArray(skills)
        ? skills
        : skills.split(',').map((s) => s.trim()).filter(Boolean);
    }

    await mistri.save();

    // Also update associated User name and phone if user exists
    if (mistri.user) {
      await User.findByIdAndUpdate(mistri.user, {
        name: mistri.name,
        phone: mistri.phone,
      });
    }

    res.json({ message: 'মিস্ত্রি প্রোফাইল সফলভাবে আপডেট হয়েছে।', mistri });
  } catch (error) {
    console.error('Admin update mistri error:', error);
    res.status(500).json({ message: 'Failed to update mistri profile.' });
  }
});

// DELETE /api/admin/mistris/:id (Admin deletes a mistri profile)
router.delete('/mistris/:id', async (req, res) => {
  try {
    const mistri = await MistriProfile.findByIdAndDelete(req.params.id);
    if (!mistri) {
      return res.status(404).json({ message: 'Mistri not found.' });
    }
    res.json({ message: 'মিস্ত্রি প্রোফাইল সফলভাবে মুছে ফেলা হয়েছে।' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete mistri.' });
  }
});

// PATCH /api/admin/mistris/:id/toggle-verify
router.patch('/mistris/:id/toggle-verify', async (req, res) => {
  try {
    const mistri = await MistriProfile.findById(req.params.id);
    if (!mistri) {
      return res.status(404).json({ message: 'Mistri not found.' });
    }
    mistri.isVerified = !mistri.isVerified;
    await mistri.save();
    res.json({ message: 'Verification status updated.', mistri });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update verification.' });
  }
});

// GET /api/admin/config (Fetch system & API config)
router.get('/config', async (req, res) => {
  try {
    let config = await SystemConfig.findOne({ key: 'main_config' });
    if (!config) {
      config = await SystemConfig.create({
        key: 'main_config',
        apiUrl: 'https://mistriq.vercel.app',
        websiteUrl: 'https://mistriq.vercel.app',
        helpline: '01406791944',
      });
    }
    res.json(config);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch system config.' });
  }
});

// PUT /api/admin/config (Admin updates API URL, website URL, helpline)
router.put('/config', async (req, res) => {
  try {
    const { apiUrl, websiteUrl, helpline, announcement } = req.body;
    let config = await SystemConfig.findOne({ key: 'main_config' });
    if (!config) {
      config = new SystemConfig({ key: 'main_config' });
    }

    if (apiUrl) config.apiUrl = apiUrl.trim().replace(/\/$/, '');
    if (websiteUrl) config.websiteUrl = websiteUrl.trim().replace(/\/$/, '');
    if (helpline) config.helpline = helpline.trim();
    if (announcement !== undefined) config.announcement = announcement.trim();
    config.updatedBy = req.user?.email || 'Super Admin';

    await config.save();
    res.json({ message: 'সিস্টেম ও API কনফিগারেশন সফলভাবে আপডেট হয়েছে!', config });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update system config.' });
  }
});

export default router;
