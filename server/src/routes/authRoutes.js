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

// Setup Multer for optional profile pictures
const uploadDir = path.resolve('uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'avatar-' + uniqueSuffix + ext);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|gif/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) {
      return cb(null, true);
    }
    cb(new Error('Only image files (jpg, png, webp) are permitted.'));
  },
});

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
router.post('/register', upload.single('avatarFile'), async (req, res) => {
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
      availabilityShifts,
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
      finalAvatar = `/uploads/${req.file.filename}`;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email,
      phone: cleanPhone,
      password: hashedPassword,
      role: role === 'mistri' ? 'mistri' : 'customer',
      avatar: finalAvatar,
    });

    let profile = null;
    if (role === 'mistri') {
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

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'ভুল পাসওয়ার্ড। আবার চেষ্টা করুন।' });
    }

    const token = generateToken(user);

    let mistriProfile = null;
    if (user.role === 'mistri') {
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
    if (req.user.role === 'mistri') {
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
      },
      mistriProfile,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch user profile.' });
  }
});

export default router;
