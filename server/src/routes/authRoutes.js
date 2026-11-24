import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { User } from '../models/User.js';
import { MistriProfile } from '../models/MistriProfile.js';
import { requireAuth } from '../middleware/auth.js';
import { authRateLimiter, otpRateLimiter } from '../middleware/rateLimiter.js';
import { sendFirebasePhoneOtp, verifyFirebasePhoneOtp } from '../services/firebaseAuthService.js';
import { resolveCoordinates } from './mistriRoutes.js';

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

// BD Phone Number Normalization and Strict 11-digit Validation
export const normalizeBdPhone = (phoneStr) => {
  if (!phoneStr || typeof phoneStr !== 'string') return null;
  const digits = phoneStr.replace(/\D/g, '');
  let normalized = digits;
  if (normalized.length === 13 && normalized.startsWith('8801')) {
    normalized = normalized.slice(2);
  }
  // Standard BD mobile operators: 013, 014, 015, 016, 017, 018, 019
  if (/^01[3-9]\d{8}$/.test(normalized)) {
    return normalized;
  }
  return null;
};

// Sanitizes user document: removes demo emails and guarantees isVerified is strictly false if no NID
export const sanitizeUser = (u) => {
  if (!u) return null;
  const rawEmail = u.email || '';
  const isDemo =
    rawEmail.toLowerCase().endsWith('@mistriq.worker') ||
    rawEmail.toLowerCase().endsWith('@mistriq.com') ||
    rawEmail.toLowerCase().endsWith('.internal');
  const cleanEmail = isDemo ? '' : rawEmail;
  const hasNid = Boolean(u.nidNumber && String(u.nidNumber).trim());

  return {
    id: u._id || u.id,
    _id: u._id || u.id,
    name: u.name,
    email: cleanEmail,
    phone: u.phone,
    role: u.role,
    avatar: u.avatar || '',
    isBlocked: Boolean(u.isBlocked),
    // Strictly require BOTH isVerified: true AND an actual NID number
    isVerified: Boolean(u.isVerified && hasNid),
    nidNumber: u.nidNumber || '',
    nidFrontImage: u.nidFrontImage || '',
    nidBackImage: u.nidBackImage || '',
    nidSubmittedAt: u.nidSubmittedAt || null,
    verifiedAt: u.verifiedAt || null,
    createdAt: u.createdAt || null,
    agentDetails: u.agentDetails,
  };
};

// Sanitizes mistri profile: ensures isVerified is strictly false if no NID
export const sanitizeMistriProfile = (p) => {
  if (!p) return null;
  const hasNid = Boolean(p.nidNumber && String(p.nidNumber).trim());
  const obj = p.toObject ? p.toObject() : { ...p };
  return {
    ...obj,
    isVerified: Boolean(p.isVerified && hasNid),
  };
};

// Flexible user lookup by email OR phone (matches 017..., +88017..., etc.)
export const findUserByIdentifier = async (identifier) => {
  const cleanId = (identifier || '').trim();
  if (!cleanId) return null;
  const cleanDigits = cleanId.replace(/\D/g, '');
  const last10Digits = cleanDigits.length >= 10 ? cleanDigits.slice(-10) : null;

  const conditions = [];
  if (cleanId.includes('@')) {
    conditions.push({ email: cleanId.toLowerCase() });
  }
  conditions.push({ phone: cleanId });
  const normalized = normalizeBdPhone(cleanId);
  if (normalized) {
    conditions.push({ phone: normalized });
  }
  if (last10Digits) {
    conditions.push({ phone: new RegExp(`${last10Digits}$`) });
  }
  return await User.findOne({ $or: conditions });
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
router.post('/register', authRateLimiter, uploadMiddleware, async (req, res) => {
  try {
    let {
      name,
      email,
      phone,
      password,
      role = 'customer',
      avatarUrl,
      // NID fields (Optional for now)
      nidNumber,
      nidFrontImage,
      nidBackImage,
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

    // Strict 11-digit Bangladesh phone validation & normalization
    const normalizedPhone = normalizeBdPhone(phone);
    if (!normalizedPhone) {
      return res.status(400).json({
        message: 'অনুগ্রহ করে সঠিক ১১ ডিজিটের বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX বা 018XXXXXXXX)।',
      });
    }

    // Check if user already exists with this phone number (multiple accounts blocked)
    const existingPhone = await User.findOne({ phone: normalizedPhone });
    if (existingPhone) {
      return res.status(400).json({
        message: 'এই মোবাইল নম্বরটি দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট তৈরি করা হয়েছে। অনুগ্রহ করে লগইন করুন।',
      });
    }

    // If no email provided for worker/customer, do NOT generate a fake email!
    let cleanEmail = undefined;
    if (email && email.trim() && !email.toLowerCase().endsWith('@mistriq.worker') && !email.toLowerCase().endsWith('@mistriq.com')) {
      cleanEmail = email.toLowerCase().trim();
      const existingEmail = await User.findOne({ email: cleanEmail });
      if (existingEmail) {
        return res.status(400).json({ message: 'এই ইমেইল দিয়ে ইতিপূর্বে অ্যাকাউন্ট খোলা হয়েছে।' });
      }
    }

    let finalAvatar = avatarUrl || '';
    if (req.file) {
      finalAvatar = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const validRole = ['customer', 'mistri', 'agent'].includes(role) ? role : 'customer';

    const cleanNidNumber = (nidNumber || '').trim();
    const hasNidSubmitted = Boolean(cleanNidNumber || nidFrontImage || nidBackImage);

    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      phone: normalizedPhone,
      password: hashedPassword,
      role: validRole,
      avatar: finalAvatar,
      isVerified: false, // Default unverified; admin checks and approves
      nidNumber: cleanNidNumber,
      nidFrontImage: nidFrontImage || '',
      nidBackImage: nidBackImage || '',
      nidSubmittedAt: hasNidSubmitted ? new Date() : null,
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
        const resolved = resolveCoordinates(area || city);
        if (resolved) {
          coords = { lat: resolved.lat, lng: resolved.lng };
        } else {
          const cleanArea = (area || '').toLowerCase();
          for (const [key, val] of Object.entries(AREA_COORDINATES)) {
            if (cleanArea.includes(key)) {
              coords = val;
              break;
            }
          }
        }
      }

      // If area was outside Dhaka, make sure city reflects the division/district instead of defaulting to Dhaka
      let resolvedCity = city || 'Dhaka';
      if ((!city || city.toLowerCase() === 'dhaka') && area) {
        const resolved = resolveCoordinates(area);
        if (resolved && resolved.nameEn && resolved.nameEn.toLowerCase() !== 'dhaka') {
          resolvedCity = resolved.nameEn;
        }
      }

      const isSordarAccount = validRole === 'agent' || Boolean(req.body.isSordar);
      const finalTeamSize = isSordarAccount ? (Number(teamSize) || 12) : 0;

      profile = await MistriProfile.create({
        user: user._id,
        name: user.name,
        phone: user.phone,
        category: category || (isSordarAccount ? 'Raj Mistri' : 'Raj Mistri'),
        dailyRate: Number(dailyRate) || 600,
        hourlyRate: Number(hourlyRate) || 100,
        experienceYears: Number(experienceYears) || 2,
        isSordar: isSordarAccount,
        teamSize: finalTeamSize,
        location: {
          city: resolvedCity,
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
        isVerified: false, // Must be approved by admin
        nidNumber: cleanNidNumber,
        nidFrontImage: nidFrontImage || '',
        nidBackImage: nidBackImage || '',
        nidSubmittedAt: hasNidSubmitted ? new Date() : null,
      });
    }

    const token = generateToken(user);

    return res.status(201).json({
      message: 'অভিনন্দন! আপনার অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে।',
      token,
      user: sanitizeUser(user),
      mistriProfile: sanitizeMistriProfile(profile),
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ message: error.message || 'Server error during registration.' });
  }
});

// POST /api/auth/login
// Supports login with either Email OR Phone number (flexible matching)!
router.post('/login', authRateLimiter, async (req, res) => {
  try {
    const { identifier, email, phone, password } = req.body;
    const loginKey = (identifier || email || phone || '').trim();

    if (!loginKey || !password) {
      return res.status(400).json({ message: 'মোবাইল নম্বর/ইমেইল এবং পাসওয়ার্ড প্রদান করুন।' });
    }

    const user = await findUserByIdentifier(loginKey);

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
      user: sanitizeUser(user),
      mistriProfile: sanitizeMistriProfile(mistriProfile),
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
      user: sanitizeUser(req.user),
      mistriProfile: sanitizeMistriProfile(mistriProfile),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch user profile.' });
  }
});

// PUT /api/auth/profile (Update self profile info & submit NID)
router.put('/profile', requireAuth, uploadMiddleware, async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      avatarUrl,
      teamSize,
      coverageArea,
      tradeSpecialty,
      nidNumber,
      nidFrontImage,
      nidBackImage,
    } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (name) user.name = name.trim();

    if (email !== undefined) {
      const cleanEm = (email || '').trim().toLowerCase();
      if (!cleanEm || cleanEm.endsWith('@mistriq.worker') || cleanEm.endsWith('@mistriq.com')) {
        user.email = undefined;
      } else {
        const existing = await User.findOne({ email: cleanEm, _id: { $ne: user._id } });
        if (existing) {
          return res.status(400).json({ message: 'এই ইমেইলটি অন্য একটি অ্যাকাউন্টে ব্যবহার করা হচ্ছে।' });
        }
        user.email = cleanEm;
      }
    }

    if (phone) {
      const normalizedPhone = normalizeBdPhone(phone);
      if (!normalizedPhone) {
        return res.status(400).json({ message: 'সঠিক ১১ ডিজিটের বাংলাদেশি মোবাইল নম্বর দিন।' });
      }
      const existing = await User.findOne({ phone: normalizedPhone, _id: { $ne: user._id } });
      if (existing) {
        return res.status(400).json({ message: 'এই মোবাইল নম্বরটি অন্য একটি অ্যাকাউন্টে ব্যবহার করা হচ্ছে।' });
      }
      user.phone = normalizedPhone;
    }

    if (avatarUrl) user.avatar = avatarUrl;
    if (req.file) {
      user.avatar = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    }

    // NID Information update
    if (nidNumber !== undefined) {
      user.nidNumber = nidNumber.trim();
      if (user.nidNumber) user.nidSubmittedAt = new Date();
    }
    if (nidFrontImage !== undefined) {
      user.nidFrontImage = nidFrontImage;
      if (nidFrontImage) user.nidSubmittedAt = new Date();
    }
    if (nidBackImage !== undefined) {
      user.nidBackImage = nidBackImage;
      if (nidBackImage) user.nidSubmittedAt = new Date();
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
      const mistriUpdate = {
        name: user.name,
        phone: user.phone,
        avatar: user.avatar,
      };
      if (user.nidNumber) mistriUpdate.nidNumber = user.nidNumber;
      if (user.nidFrontImage) mistriUpdate.nidFrontImage = user.nidFrontImage;
      if (user.nidBackImage) mistriUpdate.nidBackImage = user.nidBackImage;
      if (user.nidSubmittedAt) mistriUpdate.nidSubmittedAt = user.nidSubmittedAt;
      if (teamSize !== undefined) {
        mistriUpdate.teamSize = Number(teamSize);
        if (Number(teamSize) > 0) mistriUpdate.isSordar = true;
      }
      await MistriProfile.findOneAndUpdate(
        { user: user._id },
        mistriUpdate
      );
    }

    const updatedProfile = await MistriProfile.findOne({ user: user._id });

    res.json({
      message: 'প্রোফাইল সফলভাবে আপডেট হয়েছে!',
      user: sanitizeUser(user),
      mistriProfile: sanitizeMistriProfile(updatedProfile),
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'প্রোফাইল আপডেট করতে সমস্যা হয়েছে।' });
  }
});

// POST /api/auth/push-token (Save mobile app's Expo push token for free push notifications)
router.post('/push-token', requireAuth, async (req, res) => {
  try {
    const { pushToken } = req.body;
    if (!pushToken) {
      return res.status(400).json({ message: 'Push token required.' });
    }
    await User.findByIdAndUpdate(req.user._id, { pushToken: pushToken.trim() });
    res.json({ message: 'Push token registered successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to save push token.' });
  }
});

// POST /api/auth/forgot-password
// Send Real SMS OTP to phone number via Google Firebase (or fallback)
router.post('/forgot-password', otpRateLimiter, async (req, res) => {
  try {
    const { identifier } = req.body;
    const cleanId = (identifier || '').trim();

    if (!cleanId) {
      return res.status(400).json({ message: 'মোবাইল নম্বর অথবা ইমেইল প্রদান করুন।' });
    }

    const user = await findUserByIdentifier(cleanId);

    if (!user) {
      return res.status(404).json({ message: 'এই নম্বর বা ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি।' });
    }

    // Generate 6-digit OTP for internal backup
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    user.resetPasswordOtp = otp;
    user.resetPasswordExpires = expiresAt;
    user.resetPasswordVerified = false;

    let isRealSmsSent = false;

    // Send real SMS via Google Firebase Phone Auth if user has phone
    if (user.phone) {
      try {
        const fbRes = await sendFirebasePhoneOtp(user.phone);
        if (fbRes?.sessionInfo) {
          user.firebaseSessionInfo = fbRes.sessionInfo;
          isRealSmsSent = true;
          console.log(`[Firebase SMS Sent] Dispatched real SMS to ${user.phone}`);
        }
      } catch (fbErr) {
        console.warn('[Firebase SMS Warning, falling back to internal OTP]:', fbErr.message);
      }
    }

    await user.save();

    return res.json({
      success: true,
      message: isRealSmsSent
        ? `আপনার মোবাইল নম্বরে (${user.phone}) Google ফায়ারবেস থেকে ৬ ডিজিটের SMS কোড পাঠানো হয়েছে।`
        : `আপনার ${cleanId.includes('@') ? 'ইমেইল' : 'মোবাইল নম্বরে'} ৬ ডিজিটের OTP কোড পাঠানো হয়েছে।`,
      isRealSms: isRealSmsSent,
      expiresIn: '10 minutes',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({ message: 'OTP পাঠাতে সমস্যা হয়েছে। পুনরায় চেষ্টা করুন।' });
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', otpRateLimiter, async (req, res) => {
  try {
    const { identifier, otp } = req.body;
    const cleanId = (identifier || '').trim();
    const cleanOtp = (otp || '').trim();

    if (!cleanId || !cleanOtp) {
      return res.status(400).json({ message: 'মোবাইল নম্বর/ইমেইল এবং OTP প্রদান করুন।' });
    }

    const user = await findUserByIdentifier(cleanId);

    if (!user) {
      return res.status(404).json({ message: 'ব্যবহারকারী পাওয়া যায়নি।' });
    }

    if (user.resetPasswordExpires && user.resetPasswordExpires < new Date()) {
      return res.status(400).json({ message: 'OTP কোডের মেয়াদ শেষ হয়ে গেছে। আবার নতুন OTP নিন।' });
    }

    let isVerified = false;

    // First try Google Firebase Phone Auth verification if session exists
    if (user.firebaseSessionInfo) {
      try {
        const fbVerify = await verifyFirebasePhoneOtp(user.firebaseSessionInfo, cleanOtp);
        if (fbVerify?.success) {
          isVerified = true;
          console.log(`[Firebase Phone Auth] Verified code successfully for ${user.phone}`);
        }
      } catch (fbErr) {
        console.warn('[Firebase verify error, trying fallback]:', fbErr.message);
      }
    }

    // Secondary fallback: internal OTP match
    if (!isVerified && user.resetPasswordOtp && user.resetPasswordOtp === cleanOtp) {
      isVerified = true;
    }

    if (!isVerified) {
      return res.status(400).json({ message: 'ভুল OTP কোড। মোবাইলে প্রাপ্ত সঠিক কোডটি দিন।' });
    }

    user.resetPasswordVerified = true;
    await user.save();

    return res.json({
      success: true,
      message: 'OTP সফলভাবে যাচাই করা হয়েছে। এবার আপনার নতুন পাসওয়ার্ড সেট করুন।',
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    return res.status(500).json({ message: 'OTP যাচাই করতে সমস্যা হয়েছে।' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', otpRateLimiter, async (req, res) => {
  try {
    const { identifier, otp, newPassword } = req.body;
    const cleanId = (identifier || '').trim();
    const cleanOtp = (otp || '').trim();

    if (!cleanId || !newPassword) {
      return res.status(400).json({ message: 'সকল প্রয়োজনীয় তথ্য প্রদান করুন।' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' });
    }

    const user = await findUserByIdentifier(cleanId);

    if (!user) {
      return res.status(404).json({ message: 'ব্যবহারকারী পাওয়া যায়নি।' });
    }

    // Must be verified via verify-otp OR code match
    const isValid = user.resetPasswordVerified || (user.resetPasswordOtp && user.resetPasswordOtp === cleanOtp);
    if (!isValid) {
      return res.status(400).json({ message: 'OTP ভেরিফিকেশন সম্পন্ন হয়নি বা কোড ভুল।' });
    }

    if (user.resetPasswordExpires && user.resetPasswordExpires < new Date()) {
      return res.status(400).json({ message: 'OTP কোডের মেয়াদ শেষ হয়ে গেছে। পুনরায় রিকোয়েস্ট করুন।' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetPasswordOtp = null;
    user.resetPasswordExpires = null;
    user.firebaseSessionInfo = null;
    user.resetPasswordVerified = false;
    await user.save();

    return res.json({
      success: true,
      message: 'আপনার পাসওয়ার্ড সফলভাবে পরিবর্তিত হয়েছে! এবার লগইন করুন।',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({ message: 'পাসওয়ার্ড পরিবর্তন করতে সমস্যা হয়েছে।' });
  }
});

// DELETE /api/auth/account
// Delete user account & mistri profile
router.delete('/account', requireAuth, async (req, res) => {
  try {
    const userId = req.user._id;

    // Remove mistri profile if any
    await MistriProfile.deleteMany({ user: userId });

    // Remove user account
    await User.findByIdAndDelete(userId);

    return res.json({
      success: true,
      message: 'আপনার অ্যাকাউন্টটি স্থায়ীভাবে মুছে ফেলা হয়েছে।',
    });
  } catch (error) {
    console.error('Delete account error:', error);
    return res.status(500).json({ message: 'অ্যাকাউন্ট মুছে ফেলতে সমস্যা হয়েছে।' });
  }
});

export default router;
