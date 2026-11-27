import express from 'express';
import { Hire } from '../models/Hire.js';
import { User } from '../models/User.js';
import { MistriProfile } from '../models/MistriProfile.js';
import { AvailabilityPost } from '../models/AvailabilityPost.js';
import { requireAuth } from '../middleware/auth.js';
import { sendPushNotification } from '../services/pushNotificationService.js';

const router = express.Router();

// Helper: Calculate booking dates for multi-day bookings
export const calculateBookingDates = (startDateStr, duration = 1) => {
  const dates = [];
  const start = new Date(startDateStr);
  const validStart = !isNaN(start.getTime()) ? start : new Date();
  const count = Math.max(1, parseInt(duration, 10) || 1);
  for (let i = 0; i < count; i++) {
    const d = new Date(validStart);
    d.setDate(d.getDate() + i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return {
    scheduledDate: dates[0],
    endDate: dates[dates.length - 1],
    selectedDates: dates,
    durationDays: count,
  };
};

// Helper: Lock Mistri Schedule for booked dates and dismiss active availability posts
export const lockMistriSchedule = async (mistriId, datesToBook, hireId) => {
  if (!mistriId || !datesToBook || datesToBook.length === 0) return;
  try {
    const mistriDoc = await MistriProfile.findById(mistriId);
    if (mistriDoc) {
      if (!mistriDoc.bookedDates) mistriDoc.bookedDates = [];
      for (const d of datesToBook) {
        if (!mistriDoc.bookedDates.some((b) => b.date === d)) {
          mistriDoc.bookedDates.push({ date: d, hire: hireId, status: 'booked' });
        }
      }
      await mistriDoc.save();
    }

    // Auto-mark any active AvailabilityPost on these dates as 'booked'
    await AvailabilityPost.updateMany(
      {
        mistri: mistriId,
        date: { $in: datesToBook },
        status: 'active',
      },
      { status: 'booked' }
    );
  } catch (err) {
    console.error('[Lock Mistri Schedule Error]:', err.message);
  }
};

// Helper: Auto-expire past waiting bookings if scheduledDate or endDate has passed
export const autoExpirePastBookings = async () => {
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
    const mistriProfile = await MistriProfile.findOne({ user: req.user._id });
    const ownMistriId = mistriProfile ? mistriProfile._id : null;

    // Base query: NEVER show bookings hidden by this user in mobile app
    let query = {
      hiddenByUsers: { $nin: [req.user._id] },
    };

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
      if (ownMistriId) teamMistriIds.push(ownMistriId);

      query.$and = [
        { hiddenByUsers: { $nin: [req.user._id] } },
        {
          $or: [
            { mistri: { $in: teamMistriIds } },
            { 'assignedMistris.mistri': { $in: teamMistriIds } },
            { 'applicants.user': req.user._id },
            { isTeamRequest: true },
          ],
        },
      ];
      delete query.hiddenByUsers;
    } else if (req.user.role === 'mistri') {
      query.$and = [
        { hiddenByUsers: { $nin: [req.user._id] } },
        {
          $or: [
            { mistri: ownMistriId },
            { 'assignedMistris.mistri': ownMistriId },
            { 'applicants.user': req.user._id },
          ],
        },
      ];
      delete query.hiddenByUsers;
    }

    const hires = await Hire.find(query).sort({ createdAt: -1 }).lean();

    // Strict Privacy filter: Direct phone numbers are strictly admin-only!
    const sanitized = hires.map((h) => {
      // Check if current user (as mistri) has been confirmed/selected for this hire
      const isMeSelected = ownMistriId && (
        (h.mistri && h.mistri.toString() === ownMistriId.toString()) ||
        (h.assignedMistris && h.assignedMistris.some((am) => am.mistri && am.mistri.toString() === ownMistriId.toString()))
      );

      return {
        ...h,
        isMeSelected: Boolean(isMeSelected),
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
    const {
      category,
      location,
      scheduledDate,
      durationDays,
      scheduledShift,
      agreedRate,
      workDescription,
      isUrgent,
      isTeamRequest,
      requestedTeamSize,
    } = req.body;

    if (!category || !location || !workDescription) {
      return res.status(400).json({ message: 'ক্যাটাগরি, কাজের এলাকা এবং কাজের বিবরণ আবশ্যক।' });
    }

    const dateCalc = calculateBookingDates(scheduledDate || new Date().toISOString().split('T')[0], durationDays || 1);

    const hire = await Hire.create({
      customer: req.user._id,
      customerName: req.user.name || 'সম্মানিত গ্রাহক',
      customerPhone: req.user.phone || '',
      customerEmail: req.user.email || '',
      mistri: null,
      mistriName: 'খোলা কাজের আবেদন (Waiting List)',
      mistriPhone: '',
      category,
      scheduledDate: dateCalc.scheduledDate,
      endDate: dateCalc.endDate,
      selectedDates: dateCalc.selectedDates,
      durationDays: dateCalc.durationDays,
      scheduledShift: scheduledShift || 'Full Day (8 AM - 5 PM)',
      agreedRate: Number(agreedRate) || 800,
      rateType: 'daily',
      location: location.trim(),
      workDescription: workDescription.trim(),
      isUrgent: Boolean(isUrgent),
      isTeamRequest: Boolean(isTeamRequest),
      requestedTeamSize: Number(requestedTeamSize) || (isTeamRequest ? 5 : 1),
      confirmedWorkersCount: 0,
      assignedMistris: [],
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
              body: `${location} এলাকায় ${category} কাজের রিকোয়েস্ট এসেছে। দৈনিক মজুরি ৳${agreedRate}। মেয়াদ: ${dateCalc.durationDays} দিন। দ্রুত কাজের বোর্ডে আবেদন করুন!`,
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

    if (adminNotes !== undefined) hire.adminNotes = adminNotes;

    const datesToBook = hire.selectedDates && hire.selectedDates.length > 0
      ? hire.selectedDates
      : [hire.scheduledDate];

    // Handle assigning a mistri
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
            hire.actionTaken = `টিমের সকল কারিগর নিশ্চিত (${hire.confirmedWorkersCount}/${hire.requestedTeamSize || 1} জন)`;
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
          hire.actionTaken = isAdmin ? 'Confirmed by Admin Call' : 'Confirmed by Mistri';
        }

        // Lock schedule for this mistri
        await lockMistriSchedule(mistri._id, datesToBook, hire._id);
      }
    } else {
      if (status) hire.status = status;
      if (status === 'confirmed') {
        hire.actionTaken = isAdmin ? 'Confirmed by Admin Call' : 'Confirmed by Mistri';
        if (hire.mistri) {
          await lockMistriSchedule(hire.mistri, datesToBook, hire._id);
        }
      } else if (status === 'rejected' || status === 'not_approved') {
        hire.actionTaken = 'Rejected / Not Approved';
      } else if (status === 'in_progress') {
        hire.actionTaken = 'Work in progress';
      } else if (status === 'completed') {
        hire.actionTaken = 'Work Completed';
        hire.completedAt = new Date();
      }
    }

    await hire.save();

    // Trigger Free Push Notifications
    try {
      // 1. Notify Customer on Confirmation / Status Change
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
        let notifBody = 'আপনার বুকিংয়ের বর্তমান অবস্থা আপডেট হয়েছে।';

        if (hire.status === 'confirmed') {
          notifTitle = 'Mistri_Q: আপনার বুকিংটি নিশ্চিত করা হয়েছে! ✅';
          notifBody = hire.isTeamRequest
            ? `আপনার টিমের ${hire.confirmedWorkersCount}/${hire.requestedTeamSize} জন কারিগর চূড়ান্তভাবে নিশ্চিত করা হয়েছে।`
            : `আপনার বুকিং নিশ্চিত হয়েছে। কারিগর: ${hire.mistriName || 'দক্ষ কারিগর'} নির্দিষ্ট তারিখে উপস্থিত থাকবেন।`;
        } else if (hire.status === 'waiting' && hire.confirmedWorkersCount > 0) {
          notifTitle = 'Mistri_Q: টিম সদস্য যুক্ত হয়েছে 👥';
          notifBody = `আপনার দলগত কাজের জন্য ${hire.confirmedWorkersCount}/${hire.requestedTeamSize} জন কারিগর নিশ্চিত করা হয়েছে।`;
        } else if (hire.status === 'in_progress') {
          notifTitle = 'Mistri_Q: কাজ চলমান 🔨';
          notifBody = 'আপনার বুকিংয়ের কাজটি বর্তমানে চলমান অবস্থায় রয়েছে।';
        } else if (hire.status === 'completed') {
          notifTitle = 'Mistri_Q: কাজ সম্পন্ন হয়েছে! 🎉';
          notifBody = 'আপনার কাজটি সম্পন্ন হয়েছে। অনুগ্রহ করে কারিগরকে রেটিং প্রদান করুন।';
        } else if (hire.status === 'rejected' || hire.status === 'not_approved') {
          notifTitle = 'Mistri_Q: বুকিং আপডেট ⚠️';
          notifBody = 'দুঃখিত, এই সময়ে কোনো কারিগর উপলব্ধ না থাকায় বুকিংটি অনুমোদিত হয়নি।';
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
        const assignedMistri = await MistriProfile.findById(targetMistriId);
        if (assignedMistri && assignedMistri.user) {
          const mistriUser = await User.findById(assignedMistri.user);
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

// PATCH /api/hires/:id/decline (Mistri declines a waiting booking before approval)
router.patch('/:id/decline', requireAuth, async (req, res) => {
  try {
    const mistriProfile = await MistriProfile.findOne({ user: req.user._id });
    if (!mistriProfile) {
      return res.status(403).json({ message: 'শুধুমাত্র কারিগর বুকিং অনুরোধ প্রত্যাখ্যান করতে পারেন।' });
    }

    const hire = await Hire.findById(req.params.id);
    if (!hire) {
      return res.status(404).json({ message: 'বুকিং রেকর্ড পাওয়া যায়নি।' });
    }

    const isDirect = hire.mistri && hire.mistri.toString() === mistriProfile._id.toString();
    const isInTeam = (hire.assignedMistris || []).some(
      (am) => am.mistri && am.mistri.toString() === mistriProfile._id.toString()
    );
    const isApplicant = (hire.applicants || []).some(
      (a) => a.user && a.user.toString() === req.user._id.toString()
    );

    if (!isDirect && !isInTeam && !isApplicant) {
      return res.status(403).json({ message: 'এই বুকিংয়ের সাথে আপনি যুক্ত নন।' });
    }

    // Only allow decline before admin approval (waiting)
    if (hire.status !== 'waiting') {
      return res.status(400).json({ 
        message: 'অনুমোদন (Approved/Confirmed) হয়ে যাওয়ার পর বুকিং আর প্রত্যাখ্যান করা সম্ভব নয়।' 
      });
    }

    hire.status = 'rejected';
    hire.actionTaken = `কারিগর (${mistriProfile.name}) কর্তৃক কাজের অনুরোধ প্রত্যাখ্যান করা হয়েছে`;

    // Remove from assigned team if applicable
    if (hire.assignedMistris && hire.assignedMistris.length > 0) {
      hire.assignedMistris = hire.assignedMistris.filter(
        (am) => am.mistri && am.mistri.toString() !== mistriProfile._id.toString()
      );
      hire.confirmedWorkersCount = hire.assignedMistris.length;
    }

    await hire.save();

    // Notify customer
    try {
      if (hire.customer) {
        const customerUser = await User.findById(hire.customer);
        if (customerUser && customerUser.pushToken) {
          sendPushNotification({
            to: customerUser.pushToken,
            title: 'Mistri_Q: বুকিং আপডেট ⚠️',
            body: `কারিগর ${mistriProfile.name} এই মুহূর্তে ব্যস্ত থাকায় অনুরোধটি গ্রহণ করতে পারেননি। অনুগ্রহ করে অন্য কারিগর বেছে নিন।`,
            data: { hireId: String(hire._id), status: 'rejected' },
          });
        }
      }
    } catch (pushErr) {
      // ignore
    }

    res.json({ message: 'কাজের অনুরোধটি সফলভাবে প্রত্যাখ্যান করা হয়েছে।', hire });
  } catch (error) {
    console.error('Decline hire error:', error);
    res.status(500).json({ message: 'অনুরোধ প্রত্যাখ্যান করতে সমস্যা হয়েছে।' });
  }
});

// DELETE /api/hires/:id (User removes/hides booking from their own screen - Database & Admin Portal stay 100% intact)
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const hire = await Hire.findById(req.params.id);
    if (!hire) {
      return res.status(404).json({ message: 'বুকিং রেকর্ড পাওয়া যায়নি।' });
    }

    // Do NOT delete from database. Only hide from this user's view permanently.
    // Database record and Admin portal will preserve the full history permanently.
    await Hire.findByIdAndUpdate(req.params.id, {
      $addToSet: { hiddenByUsers: req.user._id },
    });

    res.json({ message: 'বুকিংটি আপনার অ্যাপ স্ক্রিন থেকে সরানো হয়েছে।' });
  } catch (error) {
    console.error('Delete hire error:', error);
    res.status(500).json({ message: 'বুকিং সরাতে সমস্যা হয়েছে।' });
  }
});

export default router;
