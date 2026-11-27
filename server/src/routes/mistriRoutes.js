import express from 'express';
import { MistriProfile } from '../models/MistriProfile.js';
import { Hire } from '../models/Hire.js';
import { User } from '../models/User.js';
import { AvailabilityPost } from '../models/AvailabilityPost.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { sanitizeMistriProfile } from './authRoutes.js';
import { sendPushNotification } from '../services/pushNotificationService.js';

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

// Known area & district coordinates dictionary for all 64 districts of Bangladesh + Dhaka hubs
export const BANGLADESH_LOCATIONS = {
  // Dhaka City & Prominent Hubs
  'mirpur': { en: 'Mirpur', bn: 'মিরপুর', lat: 23.8069, lng: 90.3687 },
  'মিরপুর': { en: 'Mirpur', bn: 'মিরপুর', lat: 23.8069, lng: 90.3687 },
  'dhanmondi': { en: 'Dhanmondi', bn: 'ধানমন্ডি', lat: 23.7461, lng: 90.3742 },
  'ধানমন্ডি': { en: 'Dhanmondi', bn: 'ধানমন্ডি', lat: 23.7461, lng: 90.3742 },
  'uttara': { en: 'Uttara', bn: 'উত্তরা', lat: 23.8759, lng: 90.3795 },
  'উত্তরা': { en: 'Uttara', bn: 'উত্তরা', lat: 23.8759, lng: 90.3795 },
  'mohammadpur': { en: 'Mohammadpur', bn: 'মোহাম্মদপুর', lat: 23.7658, lng: 90.3584 },
  'মোহাম্মদপুর': { en: 'Mohammadpur', bn: 'মোহাম্মদপুর', lat: 23.7658, lng: 90.3584 },
  'gulshan': { en: 'Gulshan', bn: 'গুলশান', lat: 23.7925, lng: 90.4078 },
  'গুলশান': { en: 'Gulshan', bn: 'গুলশান', lat: 23.7925, lng: 90.4078 },
  'banani': { en: 'Banani', bn: 'বনানী', lat: 23.7937, lng: 90.4043 },
  'বনানী': { en: 'Banani', bn: 'বনানী', lat: 23.7937, lng: 90.4043 },
  'tejgaon': { en: 'Tejgaon', bn: 'তেজগাঁও', lat: 23.7600, lng: 90.3950 },
  'তেজগাঁও': { en: 'Tejgaon', bn: 'তেজগাঁও', lat: 23.7600, lng: 90.3950 },
  'badda': { en: 'Badda', bn: 'বাড্ডা', lat: 23.7806, lng: 90.4267 },
  'বাড্ডা': { en: 'Badda', bn: 'বাড্ডা', lat: 23.7806, lng: 90.4267 },
  'rampura': { en: 'Rampura', bn: 'রামপুরা', lat: 23.7612, lng: 90.4194 },
  'রামপুরা': { en: 'Rampura', bn: 'রামপুরা', lat: 23.7612, lng: 90.4194 },
  'jatrabari': { en: 'Jatrabari', bn: 'যাত্রাবাড়ী', lat: 23.7118, lng: 90.4339 },
  'যাত্রাবাড়ী': { en: 'Jatrabari', bn: 'যাত্রাবাড়ী', lat: 23.7118, lng: 90.4339 },
  'motijheel': { en: 'Motijheel', bn: 'মতিঝিল', lat: 23.7330, lng: 90.4172 },
  'মতিঝিল': { en: 'Motijheel', bn: 'মতিঝিল', lat: 23.7330, lng: 90.4172 },
  'gabtoli': { en: 'Gabtoli', bn: 'গাবতলী', lat: 23.7844, lng: 90.3458 },
  'গাবতলী': { en: 'Gabtoli', bn: 'গাবতলী', lat: 23.7844, lng: 90.3458 },
  'khilkhet': { en: 'Khilkhet', bn: 'খিলক্ষেত', lat: 23.8317, lng: 90.4247 },
  'খিলক্ষেত': { en: 'Khilkhet', bn: 'খিলক্ষেত', lat: 23.8317, lng: 90.4247 },
  'bashundhara': { en: 'Bashundhara', bn: 'বসুন্ধরা', lat: 23.8191, lng: 90.4526 },
  'বসুন্ধরা': { en: 'Bashundhara', bn: 'বসুন্ধরা', lat: 23.8191, lng: 90.4526 },
  'malibagh': { en: 'Malibagh', bn: 'মালিবাগ', lat: 23.7483, lng: 90.4150 },
  'মালিবাগ': { en: 'Malibagh', bn: 'মালিবাগ', lat: 23.7483, lng: 90.4150 },
  'lalbagh': { en: 'Lalbagh', bn: 'লালবাগ', lat: 23.7188, lng: 90.3882 },
  'লালবাগ': { en: 'Lalbagh', bn: 'লালবাগ', lat: 23.7188, lng: 90.3882 },

  // Dhaka Division Districts
  'dhaka': { en: 'Dhaka', bn: 'ঢাকা', lat: 23.8103, lng: 90.4125 },
  'ঢাকা': { en: 'Dhaka', bn: 'ঢাকা', lat: 23.8103, lng: 90.4125 },
  'gazipur': { en: 'Gazipur', bn: 'গাজীপুর', lat: 23.9999, lng: 90.4203 },
  'গাজীপুর': { en: 'Gazipur', bn: 'গাজীপুর', lat: 23.9999, lng: 90.4203 },
  'narayanganj': { en: 'Narayanganj', bn: 'নারায়ণগঞ্জ', lat: 23.6238, lng: 90.5000 },
  'নারায়ণগঞ্জ': { en: 'Narayanganj', bn: 'নারায়ণগঞ্জ', lat: 23.6238, lng: 90.5000 },
  'narsingdi': { en: 'Narsingdi', bn: 'নরসিংদী', lat: 23.9193, lng: 90.7176 },
  'নরসিংদী': { en: 'Narsingdi', bn: 'নরসিংদী', lat: 23.9193, lng: 90.7176 },
  'tangail': { en: 'Tangail', bn: 'টাঙ্গাইল', lat: 24.2513, lng: 89.9167 },
  'টাঙ্গাইল': { en: 'Tangail', bn: 'টাঙ্গাইল', lat: 24.2513, lng: 89.9167 },
  'kishoreganj': { en: 'Kishoreganj', bn: 'কিশোরগঞ্জ', lat: 24.4449, lng: 90.7766 },
  'কিশোরগঞ্জ': { en: 'Kishoreganj', bn: 'কিশোরগঞ্জ', lat: 24.4449, lng: 90.7766 },
  'manikganj': { en: 'Manikganj', bn: 'মানিকগঞ্জ', lat: 23.8617, lng: 90.0003 },
  'মানিকগঞ্জ': { en: 'Manikganj', bn: 'মানিকগঞ্জ', lat: 23.8617, lng: 90.0003 },
  'munshiganj': { en: 'Munshiganj', bn: 'মুন্সীগঞ্জ', lat: 23.5422, lng: 90.5305 },
  'মুন্সীগঞ্জ': { en: 'Munshiganj', bn: 'মুন্সীগঞ্জ', lat: 23.5422, lng: 90.5305 },
  'faridpur': { en: 'Faridpur', bn: 'ফরিদপুর', lat: 23.6071, lng: 89.8429 },
  'ফরিদপুর': { en: 'Faridpur', bn: 'ফরিদপুর', lat: 23.6071, lng: 89.8429 },
  'gopalganj': { en: 'Gopalganj', bn: 'গোপালগঞ্জ', lat: 23.0051, lng: 89.8266 },
  'গোপালগঞ্জ': { en: 'Gopalganj', bn: 'গোপালগঞ্জ', lat: 23.0051, lng: 89.8266 },
  'madaripur': { en: 'Madaripur', bn: 'মাদারীপুর', lat: 23.1641, lng: 90.1897 },
  'মাদারীপুর': { en: 'Madaripur', bn: 'মাদারীপুর', lat: 23.1641, lng: 90.1897 },
  'rajbari': { en: 'Rajbari', bn: 'রাজবাড়ী', lat: 23.7574, lng: 89.6445 },
  'রাজবাড়ী': { en: 'Rajbari', bn: 'রাজবাড়ী', lat: 23.7574, lng: 89.6445 },
  'shariatpur': { en: 'Shariatpur', bn: 'শরীয়তপুর', lat: 23.2423, lng: 90.4348 },
  'শরীয়তপুর': { en: 'Shariatpur', bn: 'শরীয়তপুর', lat: 23.2423, lng: 90.4348 },

  // Chattogram Division Districts
  'chittagong': { en: 'Chittagong', bn: 'চট্টগ্রাম', lat: 22.3569, lng: 91.7832 },
  'chattogram': { en: 'Chattogram', bn: 'চট্টগ্রাম', lat: 22.3569, lng: 91.7832 },
  'চট্টগ্রাম': { en: 'Chattogram', bn: 'চট্টগ্রাম', lat: 22.3569, lng: 91.7832 },
  'coxs bazar': { en: "Cox's Bazar", bn: "কক্সবাজার", lat: 21.4272, lng: 92.0058 },
  'কক্সবাজার': { en: "Cox's Bazar", bn: "কক্সবাজার", lat: 21.4272, lng: 92.0058 },
  'comilla': { en: 'Comilla', bn: 'কুমিল্লা', lat: 23.4682, lng: 91.1788 },
  'cumilla': { en: 'Cumilla', bn: 'কুমিল্লা', lat: 23.4682, lng: 91.1788 },
  'কুমিল্লা': { en: 'Cumilla', bn: 'কুমিল্লা', lat: 23.4682, lng: 91.1788 },
  'chandpur': { en: 'Chandpur', bn: 'চাঁদপুর', lat: 23.2321, lng: 90.6631 },
  'চাঁদপুর': { en: 'Chandpur', bn: 'চাঁদপুর', lat: 23.2321, lng: 90.6631 },
  'brahmanbaria': { en: 'Brahmanbaria', bn: 'ব্রাহ্মণবাড়িয়া', lat: 23.9571, lng: 91.1119 },
  'ব্রাহ্মণবাড়িয়া': { en: 'Brahmanbaria', bn: 'ব্রাহ্মণবাড়িয়া', lat: 23.9571, lng: 91.1119 },
  'feni': { en: 'Feni', bn: 'ফেনী', lat: 23.0159, lng: 91.3976 },
  'ফেনী': { en: 'Feni', bn: 'ফেনী', lat: 23.0159, lng: 91.3976 },
  'noakhali': { en: 'Noakhali', bn: 'নোয়াখালী', lat: 22.8696, lng: 91.0998 },
  'নোয়াখালী': { en: 'Noakhali', bn: 'নোয়াখালী', lat: 22.8696, lng: 91.0998 },
  'lakshmipur': { en: 'Lakshmipur', bn: 'লক্ষ্মীপুর', lat: 22.9425, lng: 90.8412 },
  'লক্ষ্মীপুর': { en: 'Lakshmipur', bn: 'লক্ষ্মীপুর', lat: 22.9425, lng: 90.8412 },
  'khagrachhari': { en: 'Khagrachhari', bn: 'খাগড়াছড়ি', lat: 23.1193, lng: 91.9847 },
  'খাগড়াছড়ি': { en: 'Khagrachhari', bn: 'খাগড়াছড়ি', lat: 23.1193, lng: 91.9847 },
  'rangamati': { en: 'Rangamati', bn: 'রাঙ্গামাটি', lat: 22.6533, lng: 92.1753 },
  'রাঙ্গামাটি': { en: 'Rangamati', bn: 'রাঙ্গামাটি', lat: 22.6533, lng: 92.1753 },
  'bandarban': { en: 'Bandarban', bn: 'বান্দরবান', lat: 22.1953, lng: 92.2184 },
  'বান্দরবান': { en: 'Bandarban', bn: 'বান্দরবান', lat: 22.1953, lng: 92.2184 },

  // Sylhet Division Districts
  'sylhet': { en: 'Sylhet', bn: 'সিলেট', lat: 24.8949, lng: 91.8687 },
  'সিলেট': { en: 'Sylhet', bn: 'সিলেট', lat: 24.8949, lng: 91.8687 },
  'moulvibazar': { en: 'Moulvibazar', bn: 'মৌলভীবাজার', lat: 24.4829, lng: 91.7774 },
  'মৌলভীবাজার': { en: 'Moulvibazar', bn: 'মৌলভীবাজার', lat: 24.4829, lng: 91.7774 },
  'habiganj': { en: 'Habiganj', bn: 'হবিগঞ্জ', lat: 24.3749, lng: 91.4155 },
  'হবিগঞ্জ': { en: 'Habiganj', bn: 'হবিগঞ্জ', lat: 24.3749, lng: 91.4155 },
  'sunamganj': { en: 'Sunamganj', bn: 'সুনামগঞ্জ', lat: 25.0658, lng: 91.3950 },
  'সুনামগঞ্জ': { en: 'Sunamganj', bn: 'সুনামগঞ্জ', lat: 25.0658, lng: 91.3950 },

  // Rajshahi Division Districts
  'rajshahi': { en: 'Rajshahi', bn: 'রাজশাহী', lat: 24.3745, lng: 88.6042 },
  'রাজশাহী': { en: 'Rajshahi', bn: 'রাজশাহী', lat: 24.3745, lng: 88.6042 },
  'bogura': { en: 'Bogura', bn: 'বগুড়া', lat: 24.8465, lng: 89.3770 },
  'bogra': { en: 'Bogura', bn: 'বগুড়া', lat: 24.8465, lng: 89.3770 },
  'বগুড়া': { en: 'Bogura', bn: 'বগুড়া', lat: 24.8465, lng: 89.3770 },
  'pabna': { en: 'Pabna', bn: 'পাবনা', lat: 24.0064, lng: 89.2483 },
  'পাবনা': { en: 'Pabna', bn: 'পাবনা', lat: 24.0064, lng: 89.2483 },
  'sirajganj': { en: 'Sirajganj', bn: 'সিরাজগঞ্জ', lat: 24.4534, lng: 89.7008 },
  'সিরাজগঞ্জ': { en: 'Sirajganj', bn: 'সিরাজগঞ্জ', lat: 24.4534, lng: 89.7008 },
  'natore': { en: 'Natore', bn: 'নাটোর', lat: 24.4206, lng: 88.9324 },
  'নাটোর': { en: 'Natore', bn: 'নাটোর', lat: 24.4206, lng: 88.9324 },
  'naogaon': { en: 'Naogaon', bn: 'নওগাঁ', lat: 24.7937, lng: 88.9318 },
  'নওগাঁ': { en: 'Naogaon', bn: 'নওগাঁ', lat: 24.7937, lng: 88.9318 },
  'joypurhat': { en: 'Joypurhat', bn: 'জয়পুরহাট', lat: 25.1015, lng: 89.0277 },
  'জয়পুরহাট': { en: 'Joypurhat', bn: 'জয়পুরহাট', lat: 25.1015, lng: 89.0277 },
  'chapainawabganj': { en: 'Chapainawabganj', bn: 'চাঁপাইনবাবগঞ্জ', lat: 24.5965, lng: 88.2775 },
  'চাঁপাইনবাবগঞ্জ': { en: 'Chapainawabganj', bn: 'চাঁপাইনবাবগঞ্জ', lat: 24.5965, lng: 88.2775 },

  // Rangpur Division Districts
  'rangpur': { en: 'Rangpur', bn: 'রংপুর', lat: 25.7439, lng: 89.2752 },
  'রংপুর': { en: 'Rangpur', bn: 'রংপুর', lat: 25.7439, lng: 89.2752 },
  'dinajpur': { en: 'Dinajpur', bn: 'দিনাজপুর', lat: 25.6217, lng: 88.6355 },
  'দিনাজপুর': { en: 'Dinajpur', bn: 'দিনাজপুর', lat: 25.6217, lng: 88.6355 },
  'gaibandha': { en: 'Gaibandha', bn: 'গাইবান্ধা', lat: 25.3288, lng: 89.5406 },
  'গাইবান্ধা': { en: 'Gaibandha', bn: 'গাইবান্ধা', lat: 25.3288, lng: 89.5406 },
  'kurigram': { en: 'Kurigram', bn: 'কুড়িগ্রাম', lat: 25.8054, lng: 89.6362 },
  'কুড়িগ্রাম': { en: 'Kurigram', bn: 'কুড়িগ্রাম', lat: 25.8054, lng: 89.6362 },
  'lalmonirhat': { en: 'Lalmonirhat', bn: 'লালমনিরহাট', lat: 25.9923, lng: 89.2847 },
  'লালমনিরহাট': { en: 'Lalmonirhat', bn: 'লালমনিরহাট', lat: 25.9923, lng: 89.2847 },
  'nilphamari': { en: 'Nilphamari', bn: 'নীলফামারী', lat: 25.9318, lng: 88.8560 },
  'নীলফামারী': { en: 'Nilphamari', bn: 'নীলফামারী', lat: 25.9318, lng: 88.8560 },
  'panchagarh': { en: 'Panchagarh', bn: 'পঞ্চগড়', lat: 26.3411, lng: 88.5542 },
  'পঞ্চগড়': { en: 'Panchagarh', bn: 'পঞ্চগড়', lat: 26.3411, lng: 88.5542 },
  'thakurgaon': { en: 'Thakurgaon', bn: 'ঠাকুরগাঁও', lat: 26.0337, lng: 88.4617 },
  'ঠাকুরগাঁও': { en: 'Thakurgaon', bn: 'ঠাকুরগাঁও', lat: 26.0337, lng: 88.4617 },

  // Khulna Division Districts
  'khulna': { en: 'Khulna', bn: 'খুলনা', lat: 22.8456, lng: 89.5403 },
  'খুলনা': { en: 'Khulna', bn: 'খুলনা', lat: 22.8456, lng: 89.5403 },
  'jashore': { en: 'Jashore', bn: 'যশোর', lat: 23.1664, lng: 89.2081 },
  'jessore': { en: 'Jashore', bn: 'যশোর', lat: 23.1664, lng: 89.2081 },
  'যশোর': { en: 'Jashore', bn: 'যশোর', lat: 23.1664, lng: 89.2081 },
  'kushtia': { en: 'Kushtia', bn: 'কুষ্টিয়া', lat: 23.9013, lng: 89.1205 },
  'কুষ্টিয়া': { en: 'Kushtia', bn: 'কুষ্টিয়া', lat: 23.9013, lng: 89.1205 },
  'jhenaidah': { en: 'Jhenaidah', bn: 'ঝিনাইদহ', lat: 23.5450, lng: 89.1726 },
  'ঝিনাইদহ': { en: 'Jhenaidah', bn: 'ঝিনাইদহ', lat: 23.5450, lng: 89.1726 },
  'satkhira': { en: 'Satkhira', bn: 'সাতক্ষীরা', lat: 22.7185, lng: 89.0705 },
  'সাতক্ষীরা': { en: 'Satkhira', bn: 'সাতক্ষীরা', lat: 22.7185, lng: 89.0705 },
  'bagerhat': { en: 'Bagerhat', bn: 'বাগেরহাট', lat: 22.6516, lng: 89.7859 },
  'বাগেরহাট': { en: 'Bagerhat', bn: 'বাগেরহাট', lat: 22.6516, lng: 89.7859 },
  'chuadanga': { en: 'Chuadanga', bn: 'চুয়াডাঙ্গা', lat: 23.6402, lng: 88.8418 },
  'চুয়াডাঙ্গা': { en: 'Chuadanga', bn: 'চুয়াডাঙ্গা', lat: 23.6402, lng: 88.8418 },
  'magura': { en: 'Magura', bn: 'মাগুরা', lat: 23.4873, lng: 89.4198 },
  'মাগুরা': { en: 'Magura', bn: 'মাগুরা', lat: 23.4873, lng: 89.4198 },
  'meherpur': { en: 'Meherpur', bn: 'মেহেরপুর', lat: 23.7622, lng: 88.6318 },
  'মেহেরপুর': { en: 'Meherpur', bn: 'মেহেরপুর', lat: 23.7622, lng: 88.6318 },
  'narail': { en: 'Narail', bn: 'নড়াইল', lat: 23.1725, lng: 89.5127 },
  'নড়াইল': { en: 'Narail', bn: 'নড়াইল', lat: 23.1725, lng: 89.5127 },

  // Barishal Division Districts
  'barishal': { en: 'Barishal', bn: 'বরিশাল', lat: 22.7010, lng: 90.3535 },
  'barisal': { en: 'Barisal', bn: 'বরিশাল', lat: 22.7010, lng: 90.3535 },
  'বরিশাল': { en: 'Barishal', bn: 'বরিশাল', lat: 22.7010, lng: 90.3535 },
  'bhola': { en: 'Bhola', bn: 'ভোলা', lat: 22.6859, lng: 90.6481 },
  'ভোলা': { en: 'Bhola', bn: 'ভোলা', lat: 22.6859, lng: 90.6481 },
  'patuakhali': { en: 'Patuakhali', bn: 'পটুয়াখালী', lat: 22.3596, lng: 90.3299 },
  'পটুয়াখালী': { en: 'Patuakhali', bn: 'পটুয়াখালী', lat: 22.3596, lng: 90.3299 },
  'pirojpur': { en: 'Pirojpur', bn: 'পিরোজপুর', lat: 22.5841, lng: 89.9720 },
  'পিরোজপুর': { en: 'Pirojpur', bn: 'পিরোজপুর', lat: 22.5841, lng: 89.9720 },
  'barguna': { en: 'Barguna', bn: 'বরগুনা', lat: 22.1570, lng: 90.1256 },
  'বরগুনা': { en: 'Barguna', bn: 'বরগুনা', lat: 22.1570, lng: 90.1256 },
  'jhalokathi': { en: 'Jhalokathi', bn: 'ঝালকাঠি', lat: 22.6406, lng: 90.1987 },
  'ঝালকাঠি': { en: 'Jhalokathi', bn: 'ঝালকাঠি', lat: 22.6406, lng: 90.1987 },

  // Mymensingh Division Districts
  'mymensingh': { en: 'Mymensingh', bn: 'ময়মনসিংহ', lat: 24.7471, lng: 90.4203 },
  'ময়মনসিংহ': { en: 'Mymensingh', bn: 'ময়মনসিংহ', lat: 24.7471, lng: 90.4203 },
  'jamalpur': { en: 'Jamalpur', bn: 'জামালপুর', lat: 24.9375, lng: 89.9378 },
  'জামালপুর': { en: 'Jamalpur', bn: 'জামালপুর', lat: 24.9375, lng: 89.9378 },
  'netrokona': { en: 'Netrokona', bn: 'নেত্রকোণা', lat: 24.8709, lng: 90.7279 },
  'নেত্রকোণা': { en: 'Netrokona', bn: 'নেত্রকোণা', lat: 24.8709, lng: 90.7279 },
  'sherpur': { en: 'Sherpur', bn: 'শেরপুর', lat: 25.0205, lng: 90.0153 },
  'শেরপুর': { en: 'Sherpur', bn: 'শেরপুর', lat: 25.0205, lng: 90.0153 },

  // Key Upazilas & District Aliases across Bangladesh
  'savar': { en: 'Savar', bn: 'সাভার', lat: 23.8583, lng: 90.2667 },
  'সাভার': { en: 'Savar', bn: 'সাভার', lat: 23.8583, lng: 90.2667 },
  'keraniganj': { en: 'Keraniganj', bn: 'কেরানীগঞ্জ', lat: 23.6844, lng: 90.3125 },
  'কেরানীগঞ্জ': { en: 'Keraniganj', bn: 'কেরানীগঞ্জ', lat: 23.6844, lng: 90.3125 },
  'dhamrai': { en: 'Dhamrai', bn: 'ধামরাই', lat: 23.9189, lng: 90.2114 },
  'ধামরাই': { en: 'Dhamrai', bn: 'ধামরাই', lat: 23.9189, lng: 90.2114 },
  'nawabganj': { en: 'Chapainawabganj', bn: 'চাঁপাইনবাবগঞ্জ', lat: 24.5965, lng: 88.2775 },
  'নবাবগঞ্জ': { en: 'Chapainawabganj', bn: 'চাঁপাইনবাবগঞ্জ', lat: 24.5965, lng: 88.2775 },
  'jhalokati': { en: 'Jhalokathi', bn: 'ঝালকাঠি', lat: 22.6406, lng: 90.1987 },
  'ঝালকাটী': { en: 'Jhalokathi', bn: 'ঝালকাঠি', lat: 22.6406, lng: 90.1987 },
  'maulvibazar': { en: 'Moulvibazar', bn: 'মৌলভীবাজার', lat: 24.4829, lng: 91.7774 },
  'moulvibazar': { en: 'Moulvibazar', bn: 'মৌলভীবাজার', lat: 24.4829, lng: 91.7774 },
  'মৌলভীবাজার': { en: 'Moulvibazar', bn: 'মৌলভীবাজার', lat: 24.4829, lng: 91.7774 },
};

export function resolveCoordinates(queryStr) {
  if (!queryStr) return null;
  const clean = queryStr.toLowerCase().trim();

  // 1. Direct exact key match
  if (BANGLADESH_LOCATIONS[clean]) {
    const d = BANGLADESH_LOCATIONS[clean];
    return { lat: d.lat, lng: d.lng, nameEn: d.en, nameBn: d.bn };
  }

  // 2. Tokenize by separators (comma, dash, slash, brackets)
  // Check if any specific sub-token matches directly (e.g. "Savar" from "Savar, Dhaka")
  const tokens = clean.split(/[,–—\(\)\/]+/).map((t) => t.trim()).filter(Boolean);
  for (const token of tokens) {
    if (BANGLADESH_LOCATIONS[token]) {
      const d = BANGLADESH_LOCATIONS[token];
      return { lat: d.lat, lng: d.lng, nameEn: d.en, nameBn: d.bn };
    }
  }

  // 3. Substring matching sorted by longest key first
  // This guarantees specific upazila/thana keys ("savar", "mirpur") match before broad ("dhaka")
  const sortedKeys = Object.keys(BANGLADESH_LOCATIONS).sort((a, b) => b.length - a.length);
  for (const key of sortedKeys) {
    if (clean.includes(key.toLowerCase())) {
      const data = BANGLADESH_LOCATIONS[key];
      return { lat: data.lat, lng: data.lng, nameEn: data.en, nameBn: data.bn };
    }
  }

  return null;
}

export function buildAreaRegex(areaInput) {
  if (!areaInput || areaInput === 'All' || areaInput === 'সকল এলাকা') return null;
  const clean = areaInput.trim();
  const lower = clean.toLowerCase();

  const synonyms = new Set([clean, lower]);

  // Direct lookup in BANGLADESH_LOCATIONS
  if (BANGLADESH_LOCATIONS[lower]) {
    const loc = BANGLADESH_LOCATIONS[lower];
    if (loc.en) {
      synonyms.add(loc.en);
      synonyms.add(loc.en.toLowerCase());
    }
    if (loc.bn) synonyms.add(loc.bn);
  }

  // Iterate all entries in BANGLADESH_LOCATIONS for substring/alias matches
  for (const [key, loc] of Object.entries(BANGLADESH_LOCATIONS)) {
    if (lower === key || lower.includes(key) || key.includes(lower)) {
      if (loc.en) {
        synonyms.add(loc.en);
        synonyms.add(loc.en.toLowerCase());
      }
      if (loc.bn) synonyms.add(loc.bn);
    }
  }

  // Check sub-tokens
  const tokens = clean.split(/[\s,–—\(\)\/]+/).filter(Boolean);
  for (const t of tokens) {
    const tLower = t.toLowerCase();
    if (BANGLADESH_LOCATIONS[tLower]) {
      const loc = BANGLADESH_LOCATIONS[tLower];
      if (loc.en) {
        synonyms.add(loc.en);
        synonyms.add(loc.en.toLowerCase());
      }
      if (loc.bn) synonyms.add(loc.bn);
    }
  }

  const escaped = Array.from(synonyms)
    .filter((s) => s && s.length >= 2)
    .map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  if (!escaped.length) return new RegExp(clean, 'i');
  return new RegExp(escaped.join('|'), 'i');
}

function getMistriLocationCoordinates(m) {
  // If the profile already has verified GPS coordinates, use them directly
  if (
    m.location?.coordinates?.lat &&
    m.location?.coordinates?.lng &&
    m.location.coordinates.lat >= 20 &&
    m.location.coordinates.lat <= 27 &&
    m.location.coordinates.lng >= 88 &&
    m.location.coordinates.lng <= 93
  ) {
    const isGenericDhaka =
      Math.abs(m.location.coordinates.lat - 23.8103) < 0.001 &&
      Math.abs(m.location.coordinates.lng - 90.4125) < 0.001;
    const areaKey = (m.location?.area || '').toLowerCase().trim();
    if (!isGenericDhaka || areaKey.includes('dhaka') || areaKey.includes('ঢাকা') || !areaKey) {
      return m.location.coordinates;
    }
  }

  const areaKey = (m.location?.area || '').toLowerCase().trim();
  const cityKey = (m.location?.city || '').toLowerCase().trim();

  // Resolve by specific area first, then city
  const resolved = resolveCoordinates(areaKey) || resolveCoordinates(cityKey);
  if (resolved) {
    return { lat: resolved.lat, lng: resolved.lng };
  }

  return { lat: 23.8103, lng: 90.4125 };
}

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

// GET /api/mistris/market-rates (Dynamic real-time average rates calculated from actual registered mistris)
router.get('/market-rates', async (req, res) => {
  try {
    const BENCHMARK_RATES = [
      { trade: 'Raj Mistri', label: 'রাজ মিস্ত্রি', fallbackAvg: 900, fallbackMin: 800, fallbackMax: 1000, type: 'প্রতি দিন', sub: 'ইট গাঁথুনি, প্লাস্টার, আরসিসি ঢালাই' },
      { trade: 'Pipe Mistri', label: 'প্লাম্বার (পাইপ মিস্ত্রি)', fallbackAvg: 650, fallbackMin: 500, fallbackMax: 800, type: 'প্রতি ভিজিট/কাজ', sub: 'পাইপ লিক, মোটর ফিটিং, স্যানিটারি' },
      { trade: 'Electric Mistri', label: 'ইলেকট্রিশিয়ান', fallbackAvg: 650, fallbackMin: 500, fallbackMax: 800, type: 'প্রতি ভিজিট/কাজ', sub: 'ওয়্যারিং, ফ্যান, সুইচ-বোর্ড মেরামত' },
      { trade: 'Kath Mistri', label: 'কাঠ মিস্ত্রি', fallbackAvg: 1000, fallbackMin: 800, fallbackMax: 1200, type: 'প্রতি দিন', sub: 'দরজা-জানালা, ফার্নিচার, ক্যাবিনেট' },
      { trade: 'Painter Mistri', label: 'রঙ মিস্ত্রি', fallbackAvg: 800, fallbackMin: 700, fallbackMax: 900, type: 'প্রতি দিন', sub: 'দেয়াল রং, পুটি ও ডেকোরেশন' },
      { trade: 'AC Mistri', label: 'এসি ও ফ্রিজ টেকনিশিয়ান', fallbackAvg: 800, fallbackMin: 600, fallbackMax: 1000, type: 'প্রতি সার্ভিস', sub: 'মাস্টার ওয়াশ, গ্যাস রিফিল, মেরামত' },
      { trade: 'Tiles & Marble Mistri', label: 'টাইলস ও মার্বেল মিস্ত্রি', fallbackAvg: 1000, fallbackMin: 800, fallbackMax: 1200, type: 'প্রতি দিন', sub: 'মেঝে ও দেয়াল টাইলস ফিটিং' },
      { trade: 'Welder / Iron Mistri', label: 'ওয়েল্ডার ও গ্রিল মিস্ত্রি', fallbackAvg: 900, fallbackMin: 800, fallbackMax: 1100, type: 'প্রতি দিন', sub: 'গ্রিল, কলাপসিবল গেট, মেটাল কাজ' },
      { trade: 'Day Labour', label: 'দিনমজুর ও নির্মাণ সহকারী', fallbackAvg: 650, fallbackMin: 600, fallbackMax: 750, type: 'প্রতি দিন', sub: 'মালামাল বহন, মাটি কাটা, লোডিং' },
      { trade: 'Car Mechanic', label: 'গাড়ি ও মোটর মেকানিক', fallbackAvg: 750, fallbackMin: 500, fallbackMax: 1000, type: 'প্রতি সার্ভিস', sub: 'ইঞ্জিন টিউন-আপ, সাসপেনশন, ব্রেক' },
    ];

    const stats = await MistriProfile.aggregate([
      { $match: { dailyRate: { $gt: 0 } } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          avgDailyRate: { $avg: '$dailyRate' },
          minDailyRate: { $min: '$dailyRate' },
          maxDailyRate: { $max: '$dailyRate' },
        },
      },
    ]);

    const statsMap = {};
    stats.forEach((s) => {
      statsMap[s._id] = s;
    });

    const rates = BENCHMARK_RATES.map((b) => {
      const stat = statsMap[b.trade];
      if (stat && stat.count > 0 && stat.avgDailyRate > 0) {
        const roundedAvg = Math.round(stat.avgDailyRate / 10) * 10;
        return {
          trade: b.label,
          avg: `গড় ${roundedAvg} ৳`,
          rate: `${stat.minDailyRate || b.fallbackMin} - ${stat.maxDailyRate || b.fallbackMax} ৳`,
          type: b.type,
          sub: b.sub,
          isRealtime: true,
          count: stat.count,
        };
      }

      return {
        trade: b.label,
        avg: `গড় ${b.fallbackAvg} ৳`,
        rate: `${b.fallbackMin} - ${b.fallbackMax} ৳`,
        type: b.type,
        sub: b.sub,
        isRealtime: false,
        count: 0,
      };
    });

    res.json(rates);
  } catch (error) {
    console.error('Market rates error:', error);
    res.status(500).json({ message: 'Failed to fetch market rates.' });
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

    // Default sorting priority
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

    // Fetch all available mistris matching main category and availability filters
    let mistris = await MistriProfile.find(query).sort(sortOptions).lean();

    // Determine target location for proximity / GPS distance calculation
    let originLat = null;
    let originLng = null;
    let searchedResolved = null;

    // Prioritize explicit GPS coordinates if user provided them
    if (userLat && userLng) {
      originLat = Number(userLat);
      originLng = Number(userLng);
    } else if (area && area !== 'All') {
      searchedResolved = resolveCoordinates(area);
      if (searchedResolved) {
        originLat = searchedResolved.lat;
        originLng = searchedResolved.lng;
      }
    }

    // Fallback default center (Dhaka)
    if (!originLat || !originLng) {
      originLat = 23.8103;
      originLng = 90.4125;
    }

    // Attach distanceKm and direct match flag to each mistri
    mistris = mistris.map((m) => {
      const mistriCoords = getMistriLocationCoordinates(m);
      let distanceKm = null;
      if (originLat && originLng && mistriCoords?.lat && mistriCoords?.lng) {
        distanceKm = calculateDistanceKm(
          originLat,
          originLng,
          mistriCoords.lat,
          mistriCoords.lng
        );
      }

      // Check direct area match:
      // Direct match ONLY applies if the specific area truly matches AND distance is very close
      let isDirectAreaMatch = false;
      if (area && area !== 'All' && (!userLat || !userLng)) {
        const cleanSearch = area.toLowerCase().trim().replace(/(district|division|জেলা|বিভাগ)/gi, '').trim();
        const mArea = (m.location?.area || '').toLowerCase().trim();
        if (mArea && (mArea === cleanSearch || mArea.includes(cleanSearch) || cleanSearch.includes(mArea))) {
          if (distanceKm === null || distanceKm <= 5) {
            isDirectAreaMatch = true;
          }
        }
      } else if (distanceKm !== null && distanceKm <= 2.5) {
        // Within 2.5 km of client GPS is considered in immediate local area
        isDirectAreaMatch = true;
      }

      return {
        ...m,
        distanceKm: distanceKm !== null ? distanceKm : null,
        isDirectAreaMatch,
      };
    });

    // District / Zilla Filtering:
    // If user searches or selects a specific area or district (e.g. Barishal, Chandpur, Savar, Mirpur, Khagrachari):
    // Only return mistris belonging to that district / area.
    // Distance from the searched upazila/pourashava will order the mistris closest first.
    // If no mistris are in that district, returns [] (0 mistris) so UI displays "বর্তমানে এই এলাকায় কোনো কারিগর উপলব্ধ নেই".
    if (area && area !== 'All') {
      const cleanArea = area.toLowerCase().trim().replace(/(district|division|জেলা|বিভাগ)/gi, '').trim();
      const targetDistrictEn = searchedResolved?.nameEn ? searchedResolved.nameEn.toLowerCase() : cleanArea;
      const targetDistrictBn = searchedResolved?.nameBn ? searchedResolved.nameBn.toLowerCase() : cleanArea;

      mistris = mistris.filter((m) => {
        const mCity = (m.location?.city || '').toLowerCase().trim();
        const mArea = (m.location?.area || '').toLowerCase().trim();
        const mAddress = (m.location?.address || '').toLowerCase().trim();

        // 1. Explicit district or area match (by English or Bengali name)
        const isDistrictMatch =
          mCity === targetDistrictEn ||
          mCity === targetDistrictBn ||
          mCity.includes(targetDistrictEn) ||
          targetDistrictEn.includes(mCity) ||
          mArea.includes(targetDistrictEn) ||
          mArea.includes(targetDistrictBn) ||
          mAddress.includes(targetDistrictEn) ||
          mAddress.includes(targetDistrictBn) ||
          mArea.includes(cleanArea) ||
          cleanArea.includes(mArea);

        // 2. Intra-district proximity match: within travel radius (35 km) of searched upazila/location
        const isIntraDistrictProximity = m.distanceKm !== null && m.distanceKm <= 35;

        return isDistrictMatch || isIntraDistrictProximity;
      });
    }

    // Sorting Priority:
    // 1. Direct area matches first
    // 2. Sort mode: highest_rated/experience/hires vs proximity distance
    mistris.sort((a, b) => {
      if (a.isDirectAreaMatch && !b.isDirectAreaMatch) return -1;
      if (!a.isDirectAreaMatch && b.isDirectAreaMatch) return 1;

      if (sort === 'highest_rated' || sort === 'rating' || sort === 'best') {
        const ratingDiff = (b.rating || 0) - (a.rating || 0);
        if (Math.abs(ratingDiff) > 0.05) return ratingDiff;
        const hiresDiff = (b.totalHires || 0) - (a.totalHires || 0);
        if (hiresDiff !== 0) return hiresDiff;
        const expDiff = (b.experienceYears || 0) - (a.experienceYears || 0);
        if (expDiff !== 0) return expDiff;
        return (b.reviewCount || 0) - (a.reviewCount || 0);
      } else if (sort === 'experience') {
        const expDiff = (b.experienceYears || 0) - (a.experienceYears || 0);
        if (expDiff !== 0) return expDiff;
        return (b.rating || 0) - (a.rating || 0);
      } else if (sort === 'hires') {
        const hiresDiff = (b.totalHires || 0) - (a.totalHires || 0);
        if (hiresDiff !== 0) return hiresDiff;
        return (b.rating || 0) - (a.rating || 0);
      }

      if (a.distanceKm !== null && b.distanceKm !== null && a.distanceKm !== b.distanceKm) {
        return a.distanceKm - b.distanceKm;
      }
      if (a.distanceKm !== null && b.distanceKm === null) return -1;
      if (a.distanceKm === null && b.distanceKm !== null) return 1;

      return (b.rating || 0) - (a.rating || 0);
    });

    res.json(mistris.map((m) => sanitizeMistriProfile(m)));
  } catch (error) {
    console.error('Fetch mistris error:', error);
    res.status(500).json({ message: 'Failed to fetch mistris list.' });
  }
});

// POST /api/mistris/:id/hire (Client creates booking request - Strictly requires login!)
router.post('/:id/hire', requireAuth, async (req, res) => {
  try {
    const mistri = await MistriProfile.findById(req.params.id);
    if (!mistri) {
      return res.status(404).json({ message: 'Mistri not found.' });
    }

    const {
      scheduledDate = new Date().toISOString().split('T')[0],
      scheduledShift = 'Full Day (8 AM - 5 PM)',
      location = mistri.location?.area || 'Client Address',
      workDescription = 'Service Request',
      customerName,
      customerPhone,
      pushToken,
    } = req.body;

    let customerId = req.user ? req.user._id : null;
    let finalCustomerName = req.user ? req.user.name : (customerName || 'গ্রাহক');
    let finalCustomerPhone = req.user ? req.user.phone : (customerPhone || '');
    let finalCustomerEmail = req.user ? req.user.email : '';

    if (!finalCustomerPhone) {
      return res.status(400).json({ message: 'অনুগ্রহ করে আপনার যোগাযোগের মোবাইল নম্বর প্রদান করুন।' });
    }

    if (!customerId) {
      let guestUser = await User.findOne({ phone: finalCustomerPhone });
      if (!guestUser) {
        guestUser = await User.findOne({ role: 'customer' });
      }
      if (guestUser) customerId = guestUser._id;
    }

    const effectivePushToken = (pushToken || req.user?.pushToken || '').trim();
    if (effectivePushToken && customerId) {
      User.findByIdAndUpdate(customerId, { pushToken: effectivePushToken }).catch(() => {});
    }

    // Default status: 'waiting' (Waiting list in Admin panel)
    const hire = await Hire.create({
      customer: customerId,
      customerName: finalCustomerName,
      customerPhone: finalCustomerPhone,
      customerEmail: finalCustomerEmail,
      customerPushToken: effectivePushToken,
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
      status: 'waiting',
      actionTaken: 'Waiting for Admin Confirmation',
    });

    mistri.totalHires = (mistri.totalHires || 0) + 1;
    await mistri.save();

    // Trigger Push Notifications for both Mistri and Customer
    try {
      if (mistri.user) {
        const mistriUser = await User.findById(mistri.user);
        if (mistriUser && mistriUser.pushToken) {
          sendPushNotification({
            to: mistriUser.pushToken,
            title: 'Mistri_Q: নতুন বুকিং রিকোয়েস্ট! 🔔',
            body: `${finalCustomerName} আপনার ${mistri.category} কাজের জন্য বুকিং দিয়েছেন (${scheduledDate})। অ্যাডমিন নিশ্চিতকরণের অপেক্ষায় রয়েছে।`,
            data: { hireId: String(hire._id), status: 'waiting' },
          });
        }
      }

      if (effectivePushToken) {
        sendPushNotification({
          to: effectivePushToken,
          title: 'Mistri_Q: বুকিং রিকোয়েস্ট জমা হয়েছে',
          body: `${mistri.name}-এর জন্য আপনার বুকিং জমা হয়েছে। অ্যাডমিন খুব শীঘ্রই যোগাযোগ করবেন।`,
          data: { hireId: String(hire._id), status: 'waiting' },
        });
      }
    } catch (notifErr) {
      console.log('Hire notification error:', notifErr.message);
    }

    // Direct phone number is NEVER shown directly to user!
    // Admin mediates the booking call.
    return res.status(201).json({
      message: 'আপনার বুকিং রিকোয়েস্ট সফলভাবে জমা হয়েছে! অ্যাডমিন প্যানেল থেকে খুব শীঘ্রই আপনাকে কল দিয়ে বুকিং নিশ্চিত করা হবে।',
      status: 'waiting',
      hireId: hire._id,
      hireRecord: {
        _id: hire._id,
        mistriName: mistri.name,
        category: mistri.category,
        location: hire.location,
        scheduledDate: hire.scheduledDate,
        scheduledShift: hire.scheduledShift,
        agreedRate: hire.agreedRate,
        status: hire.status,
      },
    });
  } catch (error) {
    console.error('Hire error:', error);
    res.status(500).json({ message: 'বুকিং রিকোয়েস্ট প্রক্রিয়াকরণে সমস্যা হয়েছে। আবার চেষ্টা করুন।' });
  }
});

// PUT /api/mistris/me (Mistri / Agent updates their own worker profile)
router.put('/me', requireAuth, async (req, res) => {
  try {
    let profile = await MistriProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: 'আপনার কারিগর প্রোফাইল পাওয়া যায়নি।' });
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
      availabilityDays,
      availabilityShifts,
      isAvailable,
      avatar,
    } = req.body;

    if (name) profile.name = name.trim();
    if (phone) profile.phone = phone.trim();
    if (category) profile.category = category;
    if (dailyRate !== undefined) profile.dailyRate = Number(dailyRate);
    if (hourlyRate !== undefined) profile.hourlyRate = Number(hourlyRate);
    if (experienceYears !== undefined) profile.experienceYears = Number(experienceYears);
    if (bio !== undefined) profile.bio = bio;
    if (isAvailable !== undefined) profile.isAvailable = Boolean(isAvailable);
    if (avatar) profile.avatar = avatar;
    if (req.body.teamSize !== undefined) {
      profile.teamSize = Number(req.body.teamSize);
      if (profile.teamSize > 0) profile.isSordar = true;
    }
    if (req.body.isSordar !== undefined) {
      profile.isSordar = Boolean(req.body.isSordar);
    }

    if (!profile.location) {
      profile.location = {
        city: 'Dhaka',
        area: 'Mirpur',
        coordinates: { lat: 23.8103, lng: 90.4125 },
      };
    }
    if (area) profile.location.area = area.trim();
    if (city) profile.location.city = city.trim();
    if (req.body.coordinates && req.body.coordinates.lat && req.body.coordinates.lng) {
      profile.location.coordinates = {
        lat: Number(req.body.coordinates.lat),
        lng: Number(req.body.coordinates.lng),
      };
    } else if (!profile.location.coordinates || typeof profile.location.coordinates.lat !== 'number') {
      profile.location.coordinates = { lat: 23.8103, lng: 90.4125 };
    }

    if (skills !== undefined) {
      profile.skills = Array.isArray(skills)
        ? skills
        : String(skills).split(',').map((s) => s.trim()).filter(Boolean);
    }

    if (!profile.availability) {
      profile.availability = { days: [], shifts: [] };
    }

    if (availabilityDays) {
      profile.availability.days = Array.isArray(availabilityDays)
        ? availabilityDays
        : String(availabilityDays).split(',').map((d) => d.trim()).filter(Boolean);
    }

    if (availabilityShifts) {
      profile.availability.shifts = Array.isArray(availabilityShifts)
        ? availabilityShifts
        : String(availabilityShifts).split(',').map((s) => s.trim()).filter(Boolean);
    }

    await profile.save();

    // Also sync user name & phone & agentDetails
    const userUpdate = {
      name: profile.name,
      phone: profile.phone,
      avatar: profile.avatar || req.user.avatar,
    };
    if (profile.teamSize > 0 || profile.isSordar) {
      userUpdate['agentDetails.teamSize'] = profile.teamSize;
    }
    await User.findByIdAndUpdate(req.user._id, userUpdate);

    res.json({ message: 'আপনার প্রোফাইল তথ্য সফলভাবে আপডেট হয়েছে!', profile });
  } catch (error) {
    console.error('Update mistri profile error:', error);
    res.status(500).json({ message: 'প্রোফাইল আপডেট করতে সমস্যা হয়েছে।' });
  }
});

// GET /api/mistris/jobs/available
// Mistris and Area Agents / Sordars can search for client requests waiting for workers
// Direct contact numbers are masked / hidden for privacy!
router.get('/jobs/available', optionalAuth, async (req, res) => {
  try {
    const todayStr = new Date().toISOString().split('T')[0];

    // Auto-expire past waiting bookings so time over = auto-delete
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

    const { area, category, search } = req.query;

    const query = {
      status: 'waiting',
      $and: [
        {
          $or: [
            { endDate: { $gte: todayStr } },
            { endDate: { $exists: false }, scheduledDate: { $gte: todayStr } },
            { scheduledDate: { $gte: todayStr } },
          ],
        },
        {
          $or: [
            { mistri: null },
            { isTeamRequest: true },
          ],
        },
      ],
    };

    if (area && area !== 'All' && area !== 'সকল এলাকা') {
      const areaRegex = buildAreaRegex(area);
      if (areaRegex) {
        query.location = areaRegex;
      }
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { category: searchRegex },
        { location: searchRegex },
        { workDescription: searchRegex },
        { mistriName: searchRegex },
      ];
    }

    const hires = await Hire.find(query).sort({ createdAt: -1 }).lean();

    // Mask direct customer phone & direct info so mistri cannot directly see raw number
    const safeJobs = hires.map((h) => {
      const phone = h.customerPhone || '';
      const maskedPhone = phone.length > 5 
        ? `${phone.slice(0, 3)}****${phone.slice(-3)}` 
        : '*** গোপন নম্বর ***';

      const isDirectBooking = Boolean(h.mistri);

      return {
        _id: h._id,
        customerName: h.customerName || 'সম্মানিত গ্রাহক',
        maskedPhone,
        category: h.category,
        location: h.location,
        scheduledDate: h.scheduledDate,
        endDate: h.endDate || h.scheduledDate,
        selectedDates: h.selectedDates || [h.scheduledDate],
        durationDays: h.durationDays || 1,
        scheduledShift: h.scheduledShift,
        agreedRate: h.agreedRate,
        workDescription: h.workDescription,
        isUrgent: Boolean(h.isUrgent),
        isTeamRequest: Boolean(h.isTeamRequest),
        requestedTeamSize: h.requestedTeamSize || 1,
        confirmedWorkersCount: h.confirmedWorkersCount || 0,
        assignedMistris: (h.assignedMistris || []).map((am) => ({ name: am.name, mistri: am.mistri })),
        status: h.status,
        isDirectBooking,
        mistriName: h.mistriName,
        bookedMistriId: h.mistri,
        createdAt: h.createdAt,
        applicantsCount: (h.applicants || []).length,
        hasApplied: req.user ? (h.applicants || []).some((a) => a.user?.toString() === req.user._id?.toString()) : false,
      };
    });

    res.json(safeJobs);
  } catch (error) {
    console.error('Fetch available jobs error:', error);
    res.status(500).json({ message: 'কাজের তালিকা লোড করতে সমস্যা হয়েছে।' });
  }
});

// POST /api/mistris/jobs/:hireId/apply
// Mistri / Sordar applies for a waiting client job -> notifies Admin panel
router.post('/jobs/:hireId/apply', requireAuth, async (req, res) => {
  try {
    const { note = '' } = req.body;
    const hire = await Hire.findById(req.params.hireId);
    if (!hire) {
      return res.status(404).json({ message: 'কাজের রিকোয়েস্টটি পাওয়া যায়নি।' });
    }

    if (hire.status !== 'waiting') {
      return res.status(400).json({ message: 'এই কাজটি ইতিমধ্যে নির্ধারিত বা বাতিল হয়ে গেছে।' });
    }

    // Check if already applied
    const alreadyApplied = (hire.applicants || []).some(
      (a) => a.user?.toString() === req.user._id.toString()
    );

    if (alreadyApplied) {
      return res.status(400).json({ message: 'আপনি ইতিপূর্বে এই কাজের জন্য আবেদন করেছেন।' });
    }

    let mistriProfile = await MistriProfile.findOne({ user: req.user._id });

    hire.applicants.push({
      mistri: mistriProfile ? mistriProfile._id : null,
      user: req.user._id,
      name: mistriProfile?.name || req.user.name,
      phone: mistriProfile?.phone || req.user.phone,
      note: note.trim() || `${req.user.role === 'agent' ? 'এরিয়া ম্যানেজার / সর্দার' : 'কারিগর'} হিসেবে কাজটি করতে ইচ্ছুক।`,
      appliedAt: new Date(),
    });

    await hire.save();

    // Trigger Push Notification to Customer
    try {
      if (hire.customer) {
        const customerUser = await User.findById(hire.customer);
        if (customerUser && customerUser.pushToken) {
          sendPushNotification({
            to: customerUser.pushToken,
            title: 'Mistri_Q: নতুন কারিগরের আবেদন! 🛠️',
            body: `${mistriProfile?.name || req.user.name} আপনার কাজের জন্য আবেদন করেছেন। বিস্তারিত দেখতে ট্যাপ করুন।`,
            data: { hireId: String(hire._id) },
          });
        }
      }
    } catch (notifErr) {
      console.log('Apply notification error:', notifErr.message);
    }

    res.json({
      message: 'কাজের জন্য আবেদন সফলভাবে সম্পন্ন হয়েছে! অ্যাডমিন আপনার সাথে এবং গ্রাহকের সাথে যোগাযোগ করে কনফার্ম করবেন।',
      applicantsCount: hire.applicants.length,
    });
  } catch (error) {
    console.error('Apply for job error:', error);
    res.status(500).json({ message: 'কাজের আবেদনে সমস্যা হয়েছে।' });
  }
});

// -------------------------------------------------------------
// MISTRI AVAILABILITY POSTS ("কালকে ফ্রি আছি" / "কাজের জন্য প্রস্তুত" পোস্ট)
// -------------------------------------------------------------

// POST /api/mistris/availability-posts (Mistri/Sordar posts availability for a date)
router.post('/availability-posts', requireAuth, async (req, res) => {
  try {
    if (req.user.role !== 'mistri' && req.user.role !== 'agent') {
      return res.status(403).json({ message: 'শুধুমাত্র কারিগর ও এরিয়া সর্দাররা পোস্ট করতে পারবেন।' });
    }

    const mistri = await MistriProfile.findOne({ user: req.user._id });
    if (!mistri) {
      return res.status(404).json({ message: 'আপনার কারিগর প্রোফাইল পাওয়া যায়নি।' });
    }

    const { date, area, shift, note } = req.body;
    if (!date) {
      return res.status(400).json({ message: 'কাজের তারিখ নির্ধারণ করুন।' });
    }

    // Conflict check: Check if worker already has a confirmed booking on that date
    const conflictingHire = await Hire.findOne({
      mistri: mistri._id,
      scheduledDate: date.trim(),
      status: { $in: ['confirmed', 'in_progress'] },
    });

    if (conflictingHire) {
      return res.status(400).json({
        message: `আপনি ইতিমধ্যে ${date} তারিখে একটি নিশ্চিত কাজের বুকিং পেয়েছেন, তাই এই তারিখে নতুন পোস্ট করা যাবে না।`,
      });
    }

    const targetArea = (area || mistri.location?.area || 'ঢাকা').trim();

    // Check if an existing post already exists for this date; if so, update it
    let post = await AvailabilityPost.findOne({
      mistri: mistri._id,
      date: date.trim(),
      status: 'active',
    });

    if (post) {
      post.area = targetArea;
      post.shift = shift || post.shift;
      post.note = note ? note.trim() : post.note;
      post.rating = mistri.rating || 5;
      post.reviewsCount = mistri.reviewsCount || 0;
      await post.save();
    } else {
      post = await AvailabilityPost.create({
        mistri: mistri._id,
        user: req.user._id,
        mistriName: mistri.name || req.user.name,
        category: mistri.category,
        area: targetArea,
        date: date.trim(),
        shift: shift || 'Full Day (8 AM - 5 PM)',
        note: note ? note.trim() : `${date} তারিখে কাজের জন্য সম্পূর্ণ প্রস্তুত ও ফ্রি আছি।`,
        dailyRate: mistri.dailyRate || 800,
        rating: mistri.rating || 5,
        reviewsCount: mistri.reviewsCount || 0,
        isSordar: mistri.isSordar || req.user.role === 'agent',
        teamSize: mistri.teamSize || 0,
        status: 'active',
      });
    }

    res.status(201).json({
      success: true,
      message: 'আপনার কাজের পোস্ট সফলভাবে লাইভ হয়েছে! গ্রাহকদের ফিডে রেটিং অনুযায়ী এটি প্রদর্শিত হবে।',
      post,
    });
  } catch (error) {
    console.error('Create availability post error:', error);
    res.status(500).json({ message: 'পোস্ট করতে সমস্যা হয়েছে।' });
  }
});

// GET /api/mistris/availability-posts (Clients and workers see available mistri posts sorted by rating & reviews)
router.get('/availability-posts', optionalAuth, async (req, res) => {
  try {
    const todayStr = new Date().toISOString().split('T')[0];

    // Auto-delete / expire past availability posts: "time over hoye gele oi post ar dekhabe na auto delete hoye jabe"
    await AvailabilityPost.deleteMany({ date: { $lt: todayStr } });

    const { area, date, category } = req.query;
    const query = {
      status: { $in: ['active', 'booked'] },
      date: { $gte: todayStr },
    };

    if (area && area !== 'All' && area !== 'সকল এলাকা') {
      const areaRegex = buildAreaRegex(area);
      if (areaRegex) {
        query.area = areaRegex;
      }
    }
    if (date && date >= todayStr) {
      query.date = date.trim();
    }
    if (category && category !== 'All') {
      query.category = category.trim();
    }

    // Top-rated and highest-reviewed mistris appear first in clients' feed!
    const posts = await AvailabilityPost.find(query)
      .populate('mistri')
      .sort({ rating: -1, reviewsCount: -1, createdAt: -1 })
      .lean();

    // Check confirmed / active bookings for those dates
    const mistriIds = posts.map((p) => p.mistri?._id || p.mistri).filter(Boolean);
    const activeHires = await Hire.find({
      $or: [
        { mistri: { $in: mistriIds } },
        { 'assignedMistris.mistri': { $in: mistriIds } },
      ],
      status: { $in: ['confirmed', 'in_progress', 'waiting'] },
    }).select('mistri assignedMistris scheduledDate endDate selectedDates').lean();

    const bookedSet = new Set();
    activeHires.forEach((h) => {
      const dates = (h.selectedDates && h.selectedDates.length > 0) ? h.selectedDates : [h.scheduledDate];
      const mIds = [];
      if (h.mistri) mIds.push(String(h.mistri));
      if (h.assignedMistris) {
        h.assignedMistris.forEach((am) => {
          if (am.mistri) mIds.push(String(am.mistri));
        });
      }
      mIds.forEach((mId) => {
        dates.forEach((d) => bookedSet.add(`${mId}_${d}`));
      });
    });

    // Mark booked vs active
    const processedPosts = posts.map((p) => {
      const mistriId = String(p.mistri?._id || p.mistri);
      const isBooked = p.status === 'booked' || bookedSet.has(`${mistriId}_${p.date}`) ||
        Boolean(p.mistri?.bookedDates?.some((b) => b.date === p.date));

      return {
        ...p,
        status: isBooked ? 'booked' : 'active',
        isBooked,
      };
    });

    res.json(processedPosts);
  } catch (error) {
    console.error('Fetch availability posts error:', error);
    res.status(500).json({ message: 'পোস্ট তালিকা লোড করতে সমস্যা হয়েছে।' });
  }
});

// GET /api/mistris/availability-posts/my (Current mistri's own posts)
router.get('/availability-posts/my', requireAuth, async (req, res) => {
  try {
    const mistri = await MistriProfile.findOne({ user: req.user._id });
    if (!mistri) {
      return res.json([]);
    }

    const posts = await AvailabilityPost.find({
      mistri: mistri._id,
      status: 'active',
    }).sort({ date: 1 }).lean();

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: 'আপনার পোস্টগুলো লোড করা যায়নি।' });
  }
});

// DELETE /api/mistris/availability-posts/:id (Mistri owner or Admin can delete)
router.delete('/availability-posts/:id', requireAuth, async (req, res) => {
  try {
    const post = await AvailabilityPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'পোস্টটি পাওয়া যায়নি।' });
    }

    // Check permission: Must be owner or admin
    const isAdmin = req.user.role === 'admin';
    const isOwner = post.user.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ message: 'শুধুমাত্র অ্যাডমিন বা পোস্টকারী এই পোস্ট মুছে ফেলতে পারবেন।' });
    }

    await AvailabilityPost.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'পোস্টটি সফলভাবে মুছে ফেলা হয়েছে।' });
  } catch (error) {
    console.error('Delete availability post error:', error);
    res.status(500).json({ message: 'পোস্ট মুছতে ব্যর্থ হয়েছে।' });
  }
});

// DELETE /api/mistris/me
// Delete Mistri profile and user account
router.delete('/me', requireAuth, async (req, res) => {
  try {
    const userId = req.user._id;
    await MistriProfile.deleteMany({ user: userId });
    await User.findByIdAndDelete(userId);

    res.json({
      success: true,
      message: 'আপনার মিস্ত্রি অ্যাকাউন্ট ও সকল প্রোফাইল তথ্য স্থায়ীভাবে মুছে ফেলা হয়েছে।',
    });
  } catch (error) {
    console.error('Delete mistri profile error:', error);
    res.status(500).json({ message: 'মিস্ত্রি অ্যাকাউন্ট মুছতে সমস্যা হয়েছে।' });
  }
});

// GET /api/mistris/:id (Specific Mistri Profile - Placed after all specific sub-routes)
router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    if (!id || id.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(404).json({ message: 'Mistri not found.' });
    }
    const mistri = await MistriProfile.findById(id);
    if (!mistri) {
      return res.status(404).json({ message: 'Mistri not found.' });
    }
    res.json(sanitizeMistriProfile(mistri));
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving profile.' });
  }
});

export default router;
