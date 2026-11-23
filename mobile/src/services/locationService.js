// Location & Geolocation Service for Nearest Mistri Calculation
import * as Location from 'expo-location';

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
};

// Request current GPS coordinates
export async function getCurrentCoordinates() {
  try {
    const isServiceEnabled = await Location.hasServicesEnabledAsync().catch(() => false);
    if (!isServiceEnabled) {
      return {
        hasPermission: false,
        coords: null,
        error: 'Location services disabled',
      };
    }

    const { status } = await Location.requestForegroundPermissionsAsync().catch(() => ({ status: 'undetermined' }));
    if (status !== 'granted') {
      return {
        hasPermission: false,
        coords: null,
        error: 'Permission to access location was denied',
      };
    }

    let location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    }).catch(() => null);

    // Fallback to last known position if active GPS fix times out
    if (!location || !location.coords) {
      location = await Location.getLastKnownPositionAsync().catch(() => null);
    }

    if (location && location.coords) {
      let resolvedAddress = 'বর্তমান জিপিএস লোকেশন';
      try {
        const rev = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        }).catch(() => null);

        if (rev && rev[0]) {
          const first = rev[0];
          const area = first.district || first.subregion || first.city || first.region;
          if (area) {
            resolvedAddress = `${area}`;
          }
        }
      } catch (e) {
        // ignore
      }

      return {
        hasPermission: true,
        address: resolvedAddress,
        coords: {
          lat: location.coords.latitude,
          lng: location.coords.longitude,
        },
      };
    }

    return {
      hasPermission: true,
      coords: null,
      error: 'Could not obtain GPS fix',
    };
  } catch (e) {
    return {
      hasPermission: false,
      coords: null,
      error: e.message,
    };
  }
}

// Coordinate lookup by area name (supports English and Bengali)
export function getCoordinatesForArea(areaName) {
  if (!areaName || areaName === 'All') return null;
  const clean = areaName.toLowerCase().trim();
  for (const [key, data] of Object.entries(BANGLADESH_LOCATIONS)) {
    if (clean.includes(key.toLowerCase())) {
      return { lat: data.lat, lng: data.lng };
    }
  }
  return { lat: 23.8103, lng: 90.4125 }; // Dhaka center fallback
}
