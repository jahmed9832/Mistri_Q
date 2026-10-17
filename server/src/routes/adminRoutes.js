import express from 'express';
import { Hire } from '../models/Hire.js';
import { User } from '../models/User.js';
import { MistriProfile } from '../models/MistriProfile.js';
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
    const { status } = req.body;
    const hire = await Hire.findByIdAndUpdate(
      req.params.id,
      { status },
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

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users.' });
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

export default router;
