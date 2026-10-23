import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { User } from '../models/User.js';
import { MistriProfile } from '../models/MistriProfile.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Setup Multer for optional profile pictures (memory storage for Vercel & serverless compatibility)
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 4 * 1024 * 1024 }, // 4MB limit
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|gif/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) {
      return cb(null, true);
    }
    cb(new Error('শুধুমাত্র ছবি ফাইল (jpg, png, webp) আপলোড করা যাবে।'));
  },
});

const uploadMiddleware = (req, res, next) => {
  upload.single('avatarFile')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message || 'ছবি আপলোডে সমস্যা হয়েছে।' });
    }
    next();
  });
};

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, email: user.email },
    process.env.JWT_SECRET || 'mistri_q_super_secret_jwt_key_2026_secure',
    { expiresIn: '7d' }
  );
};

// Known coordinates for Dhaka areas
const AREA_COORDINATES = {
  'mirpur': { lat: 23.8069, lng: 90.3687 },
  'dhanmondi': { lat: 23.7461, lng: 90.3742 },
  'uttara': { lat: 23.8759, lng: 90.3795 },
  'mohammadpur': { lat: 23.7658, lng: 90.3584 },
  'tejgaon': { lat: 23.7600, lng: 90.3950 },
  'gulshan': { lat: 23.7925, lng: 90.4078 },
  'banani': { lat: 23.7937, lng: 90.4043 },
  'badda': { lat: 23.7806, lng: 90.4267 },
  'rampura': { lat: 23.7612, lng: 90.4194 },
  'jatrabari': { lat: 23.7118, lng: 90.4339 },
  'motijheel': { lat: 23.7330, lng: 90.4172 },
  'gabtoli': { lat: 23.7844, lng: 90.3458 },
};

// POST /api/auth/register
// Worker friendly: email optional for workers (auto-generated from phone), phone login supported
router.post('/register', uploadMiddleware, async (req, res) => {
  try {
    let {
      name,
      email,
      phone,
      password,
      role = 'customer',
      avatarUrl,
      // Mistri-specific fields if registering as Mistri
      category,
      dailyRate,
      hourlyRate,
      experienceYears,
      city = 'Dhaka',
      area = 'Mirpur',
      lat,
      lng,
      skills,
      bio,
      availabilityDays,
      // Agent-specific fields
      teamSize = 1,
      coverageArea = 'Mirpur',
      tradeSpecialty = 'Raj Mistri',
    } = req.body;

    if (!name || !phone || !password) {
      return res.status(400).json({ message: 'আপনার নাম, মোবাইল নম্বর এবং পাসওয়ার্ড প্রয়োজন।' });
    }

    const cleanPhone = phone.trim();

    // If no email provided for worker/customer, generate clean identifier
    if (!email || !email.trim()) {
      const sanitizedPhone = cleanPhone.replace(/\D/g, '');
      email = `${sanitizedPhone}@mistriq.worker`;
    } else {
      email = email.toLowerCase().trim();
    }

    // Check if user already exists with this email or phone
    const existingUser = await User.findOne({
      $or: [{ email }, { phone: cleanPhone }],
    });

    if (existingUser) {
      return res.status(400).json({ message: 'এই মোবাইল নম্বর বা ইমেইল দিয়ে ইতিপূর্বে অ্যাকাউন্ট খোলা হয়েছে।' });
    }

    let finalAvatar = avatarUrl || '';
    if (req.file) {
      finalAvatar = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const validRole = ['customer', 'mistri', 'agent'].includes(role) ? role : 'customer';

    const user = await User.create({
      name: name.trim(),
      email,
      phone: cleanPhone,
      password: hashedPassword,
      role: validRole,
      avatar: finalAvatar,
      agentDetails: validRole === 'agent' ? {
        teamSize: Number(teamSize) || 1,
        coverageArea: coverageArea || area || 'Mirpur',
        tradeSpecialty: tradeSpecialty || category || 'সকল কাজ',
      } : undefined,
    });

    let profile = null;
    if (validRole === 'mistri' || validRole === 'agent') {
      const parsedSkills = typeof skills === 'string' ? skills.split(',').map((s) => s.trim()).filter(Boolean) : (skills || []);
      const parsedDays = typeof availabilityDays === 'string' ? availabilityDays.split(',').map((d) => d.trim()).filter(Boolean) : (availabilityDays || undefined);
      const parsedShifts = typeof availabilityShifts === 'string' ? availabilityShifts.split(',').map((s) => s.trim()).filter(Boolean) : (availabilityShifts || undefined);

      // Resolve coordinates
      let coords = { lat: 23.8103, lng: 90.4125 };
      if (lat && lng) {
        coords = { lat: Number(lat), lng: Number(lng) };
      } else {
        const cleanArea = (area || '').toLowerCase();
        for (const [key, val] of Object.entries(AREA_COORDINATES)) {
          if (cleanArea.includes(key)) {
            coords = val;
            break;
          }
        }
      }

      profile = await MistriProfile.create({
        user: user._id,
        name: user.name,
        phone: user.phone,
        category: category || 'Raj Mistri',
        dailyRate: Number(dailyRate) || 600,
        hourlyRate: Number(hourlyRate) || 100,
        experienceYears: Number(experienceYears) || 2,
        location: {
          city: city || 'Dhaka',
          area: area || 'ঢাকা',
          coordinates: coords,
        },
        skills: parsedSkills.length ? parsedSkills : [category || 'সাধারণ কাজ'],
        bio: bio || `${category} হিসেবে সততা ও দক্ষতার সাথে কাজ করি।`,
        avatar: user.avatar,
        availability: {
          days: parsedDays || ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          shifts: parsedShifts || ['Full Day (8 AM - 5 PM)', 'Morning (8 AM - 1 PM)', 'Afternoon (1 PM - 6 PM)'],
        },
        isVerified: true,
      });
    }

    const token = generateToken(user);

    return res.status(201).json({
      message: 'অভিনন্দন! আপনার অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে।',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
      },
      mistriProfile: profile,
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ message: error.message || 'Server error during registration.' });
  }
});

// POST /api/auth/login
// Supports login with either Email OR Phone number!
router.post('/login', async (req, res) => {
  try {
    const { identifier, email, phone, password } = req.body;
    const loginKey = (identifier || email || phone || '').trim();

    if (!loginKey || !password) {
      return res.status(400).json({ message: 'মোবাইল নম্বর/ইমেইল এবং পাসওয়ার্ড প্রদান করুন।' });
    }

    // Find user by either email or phone
    const user = await User.findOne({
      $or: [
        { email: loginKey.toLowerCase() },
        { phone: loginKey },
      ],
    });

    if (!user) {
      return res.status(401).json({ message: 'ব্যবহারকারী পাওয়া যায়নি। সঠিক তথ্য দিন।' });
    }

    if (user.isBlocked) {
      return res.status(403).json({ message: 'আপনার অ্যাকাউন্টটি অ্যাডমিন কর্তৃক সাময়িকভাবে ব্লক বা স্থগিত করা হয়েছে। সহায়তার জন্য যোগাযোগ করুন।' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'ভুল পাসওয়ার্ড। আবার চেষ্টা করুন।' });
    }

    const token = generateToken(user);

    let mistriProfile = null;
    if (user.role === 'mistri' || user.role === 'agent') {
      mistriProfile = await MistriProfile.findOne({ user: user._id });
    }

    return res.json({
      message: 'লগইন সফল হয়েছে!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        isBlocked: user.isBlocked,
        agentDetails: user.agentDetails,
      },
      mistriProfile,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'লগইন করতে সমস্যা হচ্ছে। পরে চেষ্টা করুন।' });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res) => {
  try {
    let mistriProfile = null;
    if (req.user.role === 'mistri' || req.user.role === 'agent') {
      mistriProfile = await MistriProfile.findOne({ user: req.user._id });
    }

    return res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
        role: req.user.role,
        avatar: req.user.avatar,
        isBlocked: req.user.isBlocked,
        agentDetails: req.user.agentDetails,
      },
      mistriProfile,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch user profile.' });
  }
});

// PUT /api/auth/profile (Update self profile info)
router.put('/profile', requireAuth, uploadMiddleware, async (req, res) => {
  try {
    const { name, phone, avatarUrl, teamSize, coverageArea, tradeSpecialty } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (name) user.name = name.trim();
    if (phone) user.phone = phone.trim();
    if (avatarUrl) user.avatar = avatarUrl;
    if (req.file) {
      user.avatar = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    }

    if (user.role === 'agent') {
      user.agentDetails = {
        teamSize: teamSize !== undefined ? Number(teamSize) : (user.agentDetails?.teamSize || 1),
        coverageArea: coverageArea || user.agentDetails?.coverageArea || '',
        tradeSpecialty: tradeSpecialty || user.agentDetails?.tradeSpecialty || '',
      };
    }

    await user.save();

    // Also sync with MistriProfile if mistri/agent
    if (user.role === 'mistri' || user.role === 'agent') {
      await MistriProfile.findOneAndUpdate(
        { user: user._id },
        { name: user.name, phone: user.phone, avatar: user.avatar }
      );
    }

    const updatedProfile = await MistriProfile.findOne({ user: user._id });

    res.json({
      message: 'প্রোফাইল সফলভাবে আপডেট হয়েছে!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        isBlocked: user.isBlocked,
        agentDetails: user.agentDetails,
      },
      mistriProfile: updatedProfile,
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'প্রোফাইল আপডেট করতে সমস্যা হয়েছে।' });
  }
});

export default router;
