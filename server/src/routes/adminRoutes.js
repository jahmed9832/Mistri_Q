import express from 'express';
import { Hire } from '../models/Hire.js';
import { User } from '../models/User.js';
import { MistriProfile } from '../models/MistriProfile.js';
import { SystemConfig } from '../models/SystemConfig.js';
import { AvailabilityPost } from '../models/AvailabilityPost.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { sendPushNotification } from '../services/pushNotificationService.js';
import { sanitizeUser, sanitizeMistriProfile } from './authRoutes.js';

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
    // Auto-expire past waiting bookings so they leave waiting list automatically
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      await Hire.updateMany(
        {
          status: 'waiting',
          $or: [
            { endDate: { $lt: todayStr } },
            { endDate: { $exists: false }, scheduledDate: { $lt: todayStr } },
            { scheduledDate: { $lt: todayStr } },
          ],
        },
        {
          status: 'not_approved',
          actionTaken: 'সময়সীমা অতিক্রান্ত হওয়ায় স্বয়ংক্রিয়ভাবে অনুমোদিত হয়নি (Auto-expired)',
        }
      );
    } catch (expErr) {
      // ignore
    }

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
    const hire = await Hire.findById(req.params.id);
    if (!hire) {
      return res.status(404).json({ message: 'Hire record not found.' });
    }

    if (adminNotes !== undefined) hire.adminNotes = adminNotes;

    const datesToBook = hire.selectedDates && hire.selectedDates.length > 0
      ? hire.selectedDates
      : [hire.scheduledDate];

    if (assignedMistriId) {
      const mistri = await MistriProfile.findById(assignedMistriId);
      if (mistri) {
        if (hire.isTeamRequest) {
          if (!hire.assignedMistris) hire.assignedMistris = [];
          const already = hire.assignedMistris.some(
            (am) => am.mistri && am.mistri.toString() === mistri._id.toString()
          );
          if (!already) {
            hire.assignedMistris.push({
              mistri: mistri._id,
              name: mistri.name,
              phone: mistri.phone,
              assignedAt: new Date(),
            });
          }
          hire.confirmedWorkersCount = hire.assignedMistris.length;
          hire.mistri = hire.assignedMistris[0].mistri;
          hire.mistriName = `${hire.assignedMistris[0].name} (টিম লিডার) + ${hire.assignedMistris.length - 1} জন`;
          hire.mistriPhone = hire.assignedMistris[0].phone;

          if (hire.confirmedWorkersCount >= (hire.requestedTeamSize || 1)) {
            hire.status = 'confirmed';
            hire.actionTaken = `সম্পূর্ণ টিম নিশ্চিত (${hire.confirmedWorkersCount}/${hire.requestedTeamSize || 1} জন)`;
          } else {
            hire.status = status === 'confirmed' && hire.confirmedWorkersCount >= hire.requestedTeamSize ? 'confirmed' : 'waiting';
            hire.actionTaken = `${hire.confirmedWorkersCount}/${hire.requestedTeamSize || 1} জন কারিগর নিশ্চিত করা হয়েছে`;
          }
        } else {
          hire.mistri = mistri._id;
          hire.mistriName = mistri.name;
          hire.mistriPhone = mistri.phone;
          hire.confirmedWorkersCount = 1;
          hire.assignedMistris = [{
            mistri: mistri._id,
            name: mistri.name,
            phone: mistri.phone,
            assignedAt: new Date(),
          }];
          hire.status = status || 'confirmed';
          hire.actionTaken = 'Confirmed by Admin Call';
        }

        // Lock Mistri Schedule for all booking dates
        try {
          if (!mistri.bookedDates) mistri.bookedDates = [];
          for (const d of datesToBook) {
            if (!mistri.bookedDates.some((b) => b.date === d)) {
              mistri.bookedDates.push({ date: d, hire: hire._id, status: 'booked' });
            }
          }
          await mistri.save();

          await AvailabilityPost.updateMany(
            { mistri: mistri._id, date: { $in: datesToBook }, status: 'active' },
            { status: 'booked' }
          );
        } catch (lockErr) {
          console.error('[Lock Mistri Schedule Error]:', lockErr.message);
        }
      }
    } else {
      if (status) hire.status = status;
      if (status === 'confirmed') {
        hire.actionTaken = 'Confirmed by Admin Call';
        if (hire.mistri) {
          try {
            const m = await MistriProfile.findById(hire.mistri);
            if (m) {
              if (!m.bookedDates) m.bookedDates = [];
              for (const d of datesToBook) {
                if (!m.bookedDates.some((b) => b.date === d)) {
                  m.bookedDates.push({ date: d, hire: hire._id, status: 'booked' });
                }
              }
              await m.save();
            }
            await AvailabilityPost.updateMany(
              { mistri: hire.mistri, date: { $in: datesToBook }, status: 'active' },
              { status: 'booked' }
            );
          } catch (mErr) {
            console.error('[Admin direct confirm lock error]:', mErr.message);
          }
        }
      } else if (status === 'rejected') {
        hire.actionTaken = 'Rejected by Admin (Client may try another)';
      } else if (status === 'not_approved') {
        hire.actionTaken = 'Not Approved by Admin';
      }
    }

    await hire.save();

    // Trigger Free Push Notifications (Supports Offline Queue via Expo / FCM)
    try {
      // 1. Notify Customer
      const customerUser = hire.customer
        ? await User.findById(hire.customer)
        : (hire.customerPhone ? await User.findOne({ phone: hire.customerPhone }) : null);

      const customerTokens = [
        customerUser?.pushToken,
        hire.customerPushToken,
      ].filter(Boolean);

      const uniqueCustomerTokens = [...new Set(customerTokens)];

      if (uniqueCustomerTokens.length > 0) {
        let notifTitle = 'Mistri_Q: বুকিং আপডেট';
        let notifBody = 'আপনার বুকিংয়ের বর্তমান স্ট্যাটাস পরিবর্তন হয়েছে।';

        if (hire.status === 'confirmed') {
          notifTitle = 'Mistri_Q: আপনার বুকিংটি নিশ্চিত করা হয়েছে! ✅';
          notifBody = hire.isTeamRequest
            ? `আপনার টিমের ${hire.confirmedWorkersCount}/${hire.requestedTeamSize} জন কারিগর নিশ্চিত হয়েছে।`
            : `অ্যাডমিন মধ্যস্থতায় বুকিং নিশ্চিত হয়েছে। কারিগর: ${hire.mistriName || 'কারিগর'} আপনার সাথে যোগাযোগ করবেন।`;
        } else if (hire.status === 'waiting' && hire.confirmedWorkersCount > 0) {
          notifTitle = 'Mistri_Q: টিম সদস্য নিশ্চিত 👥';
          notifBody = `আপনার দলগত কাজের জন্য ${hire.confirmedWorkersCount}/${hire.requestedTeamSize} জন কারিগর নিশ্চিত করা হয়েছে।`;
        } else if (hire.status === 'in_progress') {
          notifTitle = 'Mistri_Q: কাজ চলমান 🔨';
          notifBody = 'আপনার বুকিংয়ের কাজটি বর্তমানে চলমান অবস্থায় রয়েছে।';
        } else if (hire.status === 'completed') {
          notifTitle = 'Mistri_Q: কাজ সম্পন্ন হয়েছে! 🎉';
          notifBody = 'আপনার সার্ভিসটি সম্পন্ন হয়েছে। ধন্যবাদ Mistri_Q ব্যবহার করার জন্য!';
        } else if (hire.status === 'rejected' || hire.status === 'not_approved') {
          notifTitle = 'Mistri_Q: বুকিং আপডেট ⚠️';
          notifBody = 'দুঃখিত, এই সময়ে কোনো কারিগর উপলব্ধ না থাকায় বুকিংটি নিশ্চিত করা সম্ভব হয়নি।';
        }

        sendPushNotification({
          to: uniqueCustomerTokens,
          title: notifTitle,
          body: notifBody,
          data: { hireId: String(hire._id), status: hire.status },
        });
      }

      // 2. Notify Mistri (when assigned or confirmed)
      const targetMistriId = assignedMistriId || hire.mistri;
      if (targetMistriId) {
        const mistriProfile = await MistriProfile.findById(targetMistriId);
        if (mistriProfile && mistriProfile.user) {
          const mistriUser = await User.findById(mistriProfile.user);
          if (mistriUser && mistriUser.pushToken) {
            let mTitle = 'Mistri_Q: নতুন কাজ বরাদ্দ হয়েছে! 🔨';
            let mBody = `আপনার জন্য একটি কাজ নিশ্চিত করা হয়েছে। এলাকা: ${hire.location || 'ঢাকা'}, তারিখ: ${hire.scheduledDate} (${hire.durationDays || 1} দিন)।`;

            if (hire.isTeamRequest) {
              mTitle = 'Mistri_Q: অভিনন্দন! কাজের টিমে আপনি নির্বাচিত ✅';
              mBody = `গ্রাহক ${hire.customerName || 'গ্রাহক'}-এর কাজের টিমে আপনাকে নির্বাচন করা হয়েছে (${hire.confirmedWorkersCount}/${hire.requestedTeamSize || 1} জন নিশ্চিত)। তারিখ: ${hire.scheduledDate}।`;
            }

            sendPushNotification({
              to: mistriUser.pushToken,
              title: mTitle,
              body: mBody,
              data: { hireId: String(hire._id), status: hire.status },
            });
          }
        }
      }
    } catch (pushErr) {
      console.error('[Push Notification Trigger Failed]:', pushErr.message);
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
    const users = await User.find().select('-password').sort({ createdAt: -1 }).lean();
    res.json(users.map((u) => sanitizeUser(u)));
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

    const adminEmail = (process.env.ADMIN_EMAIL || 'jahmed9832@gmail.com').toLowerCase();
    const isSuperAdminEmail = Boolean(user.email && user.email.toLowerCase() === adminEmail);
    const isSuperAdminPhone = Boolean(user.phone && (user.phone.includes('01406791944') || user.phone.includes('1406791944')));

    if (isSuperAdminEmail || isSuperAdminPhone) {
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

    const adminEmail = (process.env.ADMIN_EMAIL || 'jahmed9832@gmail.com').toLowerCase();
    const isSuperAdminEmail = Boolean(user.email && user.email.toLowerCase() === adminEmail);
    const isSuperAdminPhone = Boolean(user.phone && (user.phone.includes('01406791944') || user.phone.includes('1406791944')));

    if (isSuperAdminEmail || isSuperAdminPhone) {
      return res.status(400).json({ message: 'সুপার অ্যাডমিন অ্যাকাউন্ট মুছে ফেলা সম্ভব নয়।' });
    }

    // Clean up all associated records (mistri profile & availability posts)
    await MistriProfile.deleteMany({ user: user._id });
    await AvailabilityPost.deleteMany({ user: user._id });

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
    const mistris = await MistriProfile.find().sort({ createdAt: -1 }).lean();
    res.json(mistris.map((m) => sanitizeMistriProfile(m)));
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
    await AvailabilityPost.deleteMany({ mistri: req.params.id });
    res.json({ message: 'মিস্ত্রি প্রোফাইল সফলভাবে মুছে ফেলা হয়েছে।' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete mistri.' });
  }
});

// PATCH /api/admin/users/:id/toggle-verify (Admin verifies or revokes NID verification)
router.patch('/users/:id/toggle-verify', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'ব্যবহারকারী পাওয়া যায়নি।' });
    }

    // Gating: Cannot verify without NID number!
    if (!user.isVerified && (!user.nidNumber || !String(user.nidNumber).trim())) {
      return res.status(400).json({
        message: 'ব্যবহারকারীর কোনো NID নম্বর নেই। NID নম্বর ছাড়া অ্যাকাউন্ট ভেরিফাই করা সম্ভব নয়।',
      });
    }

    user.isVerified = !user.isVerified;
    if (user.isVerified) {
      user.verifiedAt = new Date();
    } else {
      user.verifiedAt = null;
    }
    await user.save();

    // If user has a MistriProfile, synchronize verification status
    await MistriProfile.updateMany(
      { user: user._id },
      { isVerified: user.isVerified }
    );

    res.json({
      message: user.isVerified ? 'অ্যাকাউন্ট সফলভাবে ভেরিফাই করা হয়েছে।' : 'ভেরিফিকেশন প্রত্যাহার করা হয়েছে।',
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error('Toggle verify user error:', error);
    res.status(500).json({ message: 'ব্যবহারকারীর ভেরিফিকেশন পরিবর্তন করতে ব্যর্থ হয়েছে।' });
  }
});

// PATCH /api/admin/mistris/:id/toggle-verify
router.patch('/mistris/:id/toggle-verify', async (req, res) => {
  try {
    const mistri = await MistriProfile.findById(req.params.id);
    if (!mistri) {
      return res.status(404).json({ message: 'Mistri not found.' });
    }

    // Gating: Cannot verify without NID number!
    if (!mistri.isVerified && (!mistri.nidNumber || !String(mistri.nidNumber).trim())) {
      return res.status(400).json({
        message: 'কারিগর বা সর্দারের কোনো NID নম্বর নেই। NID ছাড়া ভেরিফাই করা সম্ভব নয়।',
      });
    }

    mistri.isVerified = !mistri.isVerified;
    await mistri.save();

    // Sync with User account if linked
    if (mistri.user) {
      await User.findByIdAndUpdate(mistri.user, {
        isVerified: mistri.isVerified,
        verifiedAt: mistri.isVerified ? new Date() : null,
      });
    }

    res.json({ message: 'Verification status updated.', mistri: sanitizeMistriProfile(mistri) });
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

// PUT /api/admin/config (Admin updates API URL, website URL, helpline, App Update Settings)
router.put('/config', async (req, res) => {
  try {
    const { 
      apiUrl, 
      websiteUrl, 
      helpline, 
      announcement,
      latestAppVersion,
      minRequiredVersion,
      apkDownloadUrl,
      appReleaseNotes,
      forceUpdate
    } = req.body;
    let config = await SystemConfig.findOne({ key: 'main_config' });
    if (!config) {
      config = new SystemConfig({ key: 'main_config' });
    }

    if (apiUrl) config.apiUrl = apiUrl.trim().replace(/\/$/, '');
    if (websiteUrl) config.websiteUrl = websiteUrl.trim().replace(/\/$/, '');
    if (helpline) config.helpline = helpline.trim();
    if (announcement !== undefined) config.announcement = announcement.trim();
    if (latestAppVersion) config.latestAppVersion = latestAppVersion.trim();
    if (minRequiredVersion) config.minRequiredVersion = minRequiredVersion.trim();
    if (apkDownloadUrl) config.apkDownloadUrl = apkDownloadUrl.trim();
    if (appReleaseNotes !== undefined) config.appReleaseNotes = appReleaseNotes.trim();
    if (forceUpdate !== undefined) config.forceUpdate = Boolean(forceUpdate);
    config.updatedBy = req.user?.email || 'Super Admin';

    await config.save();

    // If version changed, automatically broadcast update push notifications to all users
    if (latestAppVersion && config.latestAppVersion) {
      User.find({ pushToken: { $exists: true, $ne: '' } })
        .select('pushToken')
        .lean()
        .then((users) => {
          const tokens = users.map((u) => u.pushToken).filter(Boolean);
          if (tokens.length > 0) {
            sendPushNotification({
              to: tokens,
              title: `🚀 Mistri_Q নতুন ভার্সন v${config.latestAppVersion} উপলব্ধ!`,
              body: config.appReleaseNotes || 'নতুন ফিচার ও পারফরম্যান্স আপডেট পেতে এখনই অ্যাপটি আপডেট করুন।',
              data: {
                type: 'APP_UPDATE',
                latestVersion: config.latestAppVersion,
                apkUrl: config.apkDownloadUrl,
                forceUpdate: config.forceUpdate,
              },
            }).catch((err) => console.error('[Auto Update Notif Error]', err.message));
          }
        })
        .catch(() => {});
    }

    res.json({ message: 'সিস্টেম, API এবং অ্যাপ আপডেট কনফিগারেশন সফলভাবে সেভ হয়েছে!', config });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update system config.' });
  }
});

// POST /api/admin/broadcast-app-update (Admin sends instant push notification to all users about new app update)
router.post('/broadcast-app-update', async (req, res) => {
  try {
    const config = await SystemConfig.findOne({ key: 'main_config' }).lean();
    const version = config?.latestAppVersion || '1.0.0';
    const notes = config?.appReleaseNotes || 'নতুন ফিচার ও বাগ ফিক্সসহ আপডেট উপলব্ধ।';
    const downloadUrl = config?.apkDownloadUrl || 'https://github.com/jahmed9832/Mistri_Q/releases/latest/download/Mistri_Q.apk';
    const forceUpdate = Boolean(config?.forceUpdate);

    const users = await User.find({ pushToken: { $exists: true, $ne: '' } }).select('pushToken').lean();
    const tokens = users.map((u) => u.pushToken).filter(Boolean);

    if (tokens.length > 0) {
      await sendPushNotification({
        to: tokens,
        title: `🚀 Mistri_Q নতুন ভার্সন v${version} উপলব্ধ!`,
        body: notes,
        data: {
          type: 'APP_UPDATE',
          latestVersion: version,
          apkUrl: downloadUrl,
          forceUpdate,
        },
      });
    }

    res.json({
      success: true,
      message: `${tokens.length} জন সক্রিয় ব্যবহারকারীর ফোনে আপডেট নোটিফিকেশন পাঠানো হয়েছে!`,
      count: tokens.length,
    });
  } catch (error) {
    console.error('Broadcast app update error:', error);
    res.status(500).json({ message: 'আপডেট নোটিফিকেশন পাঠাতে সমস্যা হয়েছে।' });
  }
});

// GET /api/admin/availability-posts (Admin views all mistri availability posts)
router.get('/availability-posts', async (req, res) => {
  try {
    const posts = await AvailabilityPost.find()
      .sort({ createdAt: -1 })
      .lean();
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch availability posts.' });
  }
});

// DELETE /api/admin/availability-posts/:id (Admin deletes any mistri availability post)
router.delete('/availability-posts/:id', async (req, res) => {
  try {
    const post = await AvailabilityPost.findByIdAndDelete(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'পোস্টটি পাওয়া যায়নি।' });
    }
    res.json({ success: true, message: 'কারিগরদের পোস্টটি সফলভাবে ডিলিট করা হয়েছে।' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete availability post.' });
  }
});

export default router;
