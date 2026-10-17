import express from 'express';
import { Hire } from '../models/Hire.js';
import { MistriProfile } from '../models/MistriProfile.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// GET /api/hires/my-hires (Retrieves hires where user is customer or mistri)
router.get('/my-hires', requireAuth, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    } else if (req.user.role === 'mistri') {
      const mistriProfile = await MistriProfile.findOne({ user: req.user._id });
      if (mistriProfile) {
        query.mistri = mistriProfile._id;
      } else {
        return res.json([]);
      }
    } else if (req.user.role === 'admin') {
      query = {};
    }

    const hires = await Hire.find(query).sort({ createdAt: -1 });
    res.json(hires);
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve your hires.' });
  }
});

export default router;
