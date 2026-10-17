import express from 'express';
import { MistriProfile } from '../models/MistriProfile.js';
import { Hire } from '../models/Hire.js';
import { User } from '../models/User.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Helper: Haversine distance in KM
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

// Known area coordinates dictionary for easy fallback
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

// GET /api/mistris/categories
router.get('/categories', async (req, res) => {
  try {
    const categories = [
      { name: 'Raj Mistri', label: 'রাজ মিস্ত্রি', icon: 'Hammer', count: 0 },
      { name: 'Kath Mistri', label: 'কাঠ মিস্ত্রি', icon: 'Axe', count: 0 },
      { name: 'Pipe Mistri', label: 'পাইপ মিস্ত্রি (প্লাম্বার)', icon: 'Wrench', count: 0 },
      { name: 'Electric Mistri', label: 'ইলেকট্রিক মিস্ত্রি', icon: 'Zap', count: 0 },
      { name: 'Car Mechanic', label: 'গাড়ি ও মোটর মেকানিক', icon: 'Car', count: 0 },
      { name: 'AC Mistri', label: 'এসি টেকনিশিয়ান', icon: 'Wind', count: 0 },
      { name: 'Day Labour', label: 'দিনমজুর ও নির্মাণ সহযোগী', icon: 'Users', count: 0 },
      { name: 'Tiles & Marble Mistri', label: 'টাইলস ও মার্বেল মিস্ত্রি', icon: 'Grid', count: 0 },
      { name: 'Painter Mistri', label: 'রং মিস্ত্রি', icon: 'Paintbrush', count: 0 },
      { name: 'Welder / Iron Mistri', label: 'ওয়েল্ডার ও গ্রিল মিস্ত্রি', icon: 'Flame', count: 0 },
      { name: 'Kajer Bua', label: 'কাজের বুয়া ও গৃহকর্মী', icon: 'Sparkles', count: 0 },
    ];

    const counts = await MistriProfile.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    const countMap = {};
    counts.forEach((c) => {
      countMap[c._id] = c.count;
    });

    const enriched = categories.map((cat) => ({
      ...cat,
      count: countMap[cat.name] || 0,
    }));

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch categories.' });
  }
});

// GET /api/mistris
// Filters: category, search, minPrice, maxPrice, userLat, userLng, maxDistanceKm, date, shift, area, sort
router.get('/', async (req, res) => {
  try {
    const {
      category,
      search,
      minPrice,
      maxPrice,
      date,
      shift,
      area,
      city,
      userLat,
      userLng,
      maxDistanceKm,
      sort = 'highest_rated',
    } = req.query;

    const query = { isAvailable: true };

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: searchRegex },
        { skills: { $in: [searchRegex] } },
        { 'location.area': searchRegex },
        { bio: searchRegex },
      ];
    }

    if (area && area !== 'All') {
      query['location.area'] = new RegExp(area.trim(), 'i');
    }

    if (city) {
      query['location.city'] = new RegExp(city.trim(), 'i');
    }

    if (minPrice || maxPrice) {
      query.dailyRate = {};
      if (minPrice) query.dailyRate.$gte = Number(minPrice);
      if (maxPrice) query.dailyRate.$lte = Number(maxPrice);
    }

    if (date) {
      const targetDate = new Date(date);
      if (!isNaN(targetDate)) {
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayOfWeek = dayNames[targetDate.getDay()];
        query['availability.days'] = { $in: [dayOfWeek] };
      }
    }

    if (shift && shift !== 'All') {
      query['availability.shifts'] = { $regex: new RegExp(shift, 'i') };
    }

    // Auto-sort priority: Highest Rating + Most Reviews + Most Experience + Most Hires
    let sortOptions = { rating: -1, reviewCount: -1, experienceYears: -1, totalHires: -1 };
    if (sort === 'price_asc') {
      sortOptions = { dailyRate: 1, rating: -1 };
    } else if (sort === 'price_desc') {
      sortOptions = { dailyRate: -1, rating: -1 };
    } else if (sort === 'experience') {
      sortOptions = { experienceYears: -1, rating: -1, reviewCount: -1 };
    } else if (sort === 'hires') {
      sortOptions = { totalHires: -1, rating: -1, reviewCount: -1 };
    }

    let mistris = await MistriProfile.find(query).sort(sortOptions).lean();

    // Determine target location for distance calculation
    let originLat = userLat ? Number(userLat) : null;
    let originLng = userLng ? Number(userLng) : null;

    if ((!originLat || !originLng) && area && area !== 'All') {
      const cleanArea = area.toLowerCase().trim();
      for (const [key, coords] of Object.entries(AREA_COORDINATES)) {
        if (cleanArea.includes(key)) {
          originLat = coords.lat;
          originLng = coords.lng;
          break;
        }
      }
    }

    // Attach distanceKm to each mistri
    mistris = mistris.map((m) => {
      let distanceKm = null;
      if (originLat && originLng && m.location?.coordinates?.lat && m.location?.coordinates?.lng) {
        distanceKm = calculateDistanceKm(
          originLat,
          originLng,
          m.location.coordinates.lat,
          m.location.coordinates.lng
        );
      }
      return {
        ...m,
        distanceKm,
      };
    });

    // If maxDistanceKm provided, filter out farther mistris
    if (maxDistanceKm && originLat && originLng) {
      const maxDist = Number(maxDistanceKm);
      mistris = mistris.filter((m) => m.distanceKm !== null && m.distanceKm <= maxDist);
    }

    // Sort by nearest if requested or default when GPS coordinates are present
    if (sort === 'nearest' && originLat && originLng) {
      mistris.sort((a, b) => {
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      });
    }

    res.json(mistris);
  } catch (error) {
    console.error('Fetch mistris error:', error);
    res.status(500).json({ message: 'Failed to fetch mistris list.' });
  }
});

// GET /api/mistris/:id
router.get('/:id', async (req, res) => {
  try {
    const mistri = await MistriProfile.findById(req.params.id);
    if (!mistri) {
      return res.status(404).json({ message: 'Mistri not found.' });
    }
    res.json(mistri);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving profile.' });
  }
});

// POST /api/mistris/:id/hire
router.post('/:id/hire', optionalAuth, async (req, res) => {
  try {
    const mistri = await MistriProfile.findById(req.params.id);
    if (!mistri) {
      return res.status(404).json({ message: 'Mistri not found.' });
    }

    const {
      scheduledDate = new Date().toISOString().split('T')[0],
      scheduledShift = 'Full Day (8 AM - 5 PM)',
      location = mistri.location.area || 'Client Address',
      workDescription = 'Service Request',
      customerName,
      customerPhone,
    } = req.body;

    let customerId = req.user ? req.user._id : null;
    let finalCustomerName = req.user ? req.user.name : (customerName || 'Direct Caller');
    let finalCustomerPhone = req.user ? req.user.phone : (customerPhone || 'Direct App Call');
    let finalCustomerEmail = req.user ? req.user.email : '';

    if (!customerId) {
      let guestUser = await User.findOne({ phone: finalCustomerPhone });
      if (!guestUser) {
        guestUser = await User.findOne({ role: 'customer' });
      }
      if (guestUser) customerId = guestUser._id;
    }

    const hire = await Hire.create({
      customer: customerId,
      customerName: finalCustomerName,
      customerPhone: finalCustomerPhone,
      customerEmail: finalCustomerEmail,
      mistri: mistri._id,
      mistriName: mistri.name,
      mistriPhone: mistri.phone,
      category: mistri.category,
      scheduledDate,
      scheduledShift,
      agreedRate: mistri.dailyRate,
      rateType: 'daily',
      location,
      workDescription,
      status: 'contacted',
      actionTaken: 'Direct Call / Contact Revealed',
    });

    mistri.totalHires = (mistri.totalHires || 0) + 1;
    await mistri.save();

    return res.status(201).json({
      message: 'Mistri contact unlocked successfully! Hire logged for admin inspection.',
      mistriPhone: mistri.phone,
      hireId: hire._id,
      hireRecord: hire,
    });
  } catch (error) {
    console.error('Hire error:', error);
    res.status(500).json({ message: 'Failed to process hire request.' });
  }
});

export default router;
