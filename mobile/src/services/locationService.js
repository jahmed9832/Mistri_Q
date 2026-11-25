// Location & Geolocation Service for Nearest Mistri Calculation
// Comprehensive Database of All 64 Districts and Major Upazilas of Bangladesh
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const SAVED_AREA_STORAGE_KEY = '@mistriq_saved_area';

// Comprehensive Structured List for Search & Selection
export const ALL_LOCATIONS_LIST = [
  // Dhaka Division Districts & Hubs
  { id: 'dhaka', nameBn: 'ঢাকা', nameEn: 'Dhaka', type: 'district', division: 'Dhaka', lat: 23.8103, lng: 90.4125 },
  { id: 'mirpur', nameBn: 'মিরপুর (ঢাকা)', nameEn: 'Mirpur, Dhaka', type: 'area', division: 'Dhaka', lat: 23.8069, lng: 90.3687 },
  { id: 'uttara', nameBn: 'উত্তরা (ঢাকা)', nameEn: 'Uttara, Dhaka', type: 'area', division: 'Dhaka', lat: 23.8759, lng: 90.3795 },
  { id: 'dhanmondi', nameBn: 'ধানমন্ডি (ঢাকা)', nameEn: 'Dhanmondi, Dhaka', type: 'area', division: 'Dhaka', lat: 23.7461, lng: 90.3742 },
  { id: 'gulshan', nameBn: 'গুলশান (ঢাকা)', nameEn: 'Gulshan, Dhaka', type: 'area', division: 'Dhaka', lat: 23.7925, lng: 90.4078 },
  { id: 'banani', nameBn: 'বনানী (ঢাকা)', nameEn: 'Banani, Dhaka', type: 'area', division: 'Dhaka', lat: 23.7937, lng: 90.4043 },
  { id: 'mohammadpur', nameBn: 'মোহাম্মদপুর (ঢাকা)', nameEn: 'Mohammadpur, Dhaka', type: 'area', division: 'Dhaka', lat: 23.7658, lng: 90.3584 },
  { id: 'badda', nameBn: 'বাড্ডা (ঢাকা)', nameEn: 'Badda, Dhaka', type: 'area', division: 'Dhaka', lat: 23.7806, lng: 90.4267 },
  { id: 'rampura', nameBn: 'রামপুরা (ঢাকা)', nameEn: 'Rampura, Dhaka', type: 'area', division: 'Dhaka', lat: 23.7612, lng: 90.4194 },
  { id: 'jatrabari', nameBn: 'যাত্রাবাড়ী (ঢাকা)', nameEn: 'Jatrabari, Dhaka', type: 'area', division: 'Dhaka', lat: 23.7118, lng: 90.4339 },
  { id: 'motijheel', nameBn: 'মতিঝিল (ঢাকা)', nameEn: 'Motijheel, Dhaka', type: 'area', division: 'Dhaka', lat: 23.7330, lng: 90.4172 },
  { id: 'savar', nameBn: 'সাভার (ঢাকা)', nameEn: 'Savar, Dhaka', type: 'upazila', division: 'Dhaka', lat: 23.8583, lng: 90.2667 },
  { id: 'keraniganj', nameBn: 'কেরানীগঞ্জ (ঢাকা)', nameEn: 'Keraniganj, Dhaka', type: 'upazila', division: 'Dhaka', lat: 23.6844, lng: 90.3125 },
  { id: 'dhamrai', nameBn: 'ধামরাই (ঢাকা)', nameEn: 'Dhamrai, Dhaka', type: 'upazila', division: 'Dhaka', lat: 23.9189, lng: 90.2114 },
  { id: 'gazipur', nameBn: 'গাজীপুর', nameEn: 'Gazipur', type: 'district', division: 'Dhaka', lat: 23.9999, lng: 90.4203 },
  { id: 'narayanganj', nameBn: 'নারায়ণগঞ্জ', nameEn: 'Narayanganj', type: 'district', division: 'Dhaka', lat: 23.6238, lng: 90.5000 },
  { id: 'narsingdi', nameBn: 'নরসিংদী', nameEn: 'Narsingdi', type: 'district', division: 'Dhaka', lat: 23.9193, lng: 90.7176 },
  { id: 'tangail', nameBn: 'টাঙ্গাইল', nameEn: 'Tangail', type: 'district', division: 'Dhaka', lat: 24.2513, lng: 89.9167 },
  { id: 'kishoreganj', nameBn: 'কিশোরগঞ্জ', nameEn: 'Kishoreganj', type: 'district', division: 'Dhaka', lat: 24.4449, lng: 90.7766 },
  { id: 'manikganj', nameBn: 'মানিকগঞ্জ', nameEn: 'Manikganj', type: 'district', division: 'Dhaka', lat: 23.8617, lng: 90.0003 },
  { id: 'munshiganj', nameBn: 'মুন্সীগঞ্জ', nameEn: 'Munshiganj', type: 'district', division: 'Dhaka', lat: 23.5422, lng: 90.5305 },
  { id: 'faridpur', nameBn: 'ফরিদপুর', nameEn: 'Faridpur', type: 'district', division: 'Dhaka', lat: 23.6071, lng: 89.8429 },
  { id: 'gopalganj', nameBn: 'গোপালগঞ্জ', nameEn: 'Gopalganj', type: 'district', division: 'Dhaka', lat: 23.0051, lng: 89.8266 },
  { id: 'madaripur', nameBn: 'মাদারীপুর', nameEn: 'Madaripur', type: 'district', division: 'Dhaka', lat: 23.1641, lng: 90.1897 },
  { id: 'rajbari', nameBn: 'রাজবাড়ী', nameEn: 'Rajbari', type: 'district', division: 'Dhaka', lat: 23.7574, lng: 89.6445 },
  { id: 'shariatpur', nameBn: 'শরীয়তপুর', nameEn: 'Shariatpur', type: 'district', division: 'Dhaka', lat: 23.2423, lng: 90.4348 },

  // Chattogram Division Districts & Upazilas
  { id: 'chattogram', nameBn: 'চট্টগ্রাম', nameEn: 'Chattogram', type: 'district', division: 'Chattogram', lat: 22.3569, lng: 91.7832 },
  { id: 'hathazari', nameBn: 'হাটহাজারী (চট্টগ্রাম)', nameEn: 'Hathazari, Chattogram', type: 'upazila', division: 'Chattogram', lat: 22.5083, lng: 91.8083 },
  { id: 'patiya', nameBn: 'পটিয়া (চট্টগ্রাম)', nameEn: 'Patiya, Chattogram', type: 'upazila', division: 'Chattogram', lat: 22.2961, lng: 91.9806 },
  { id: 'sitakunda', nameBn: 'সীতাকুণ্ড (চট্টগ্রাম)', nameEn: 'Sitakunda, Chattogram', type: 'upazila', division: 'Chattogram', lat: 22.6167, lng: 91.6667 },
  { id: 'raozan', nameBn: 'রাউজান (চট্টগ্রাম)', nameEn: 'Raozan, Chattogram', type: 'upazila', division: 'Chattogram', lat: 22.5333, lng: 91.9167 },
  { id: 'coxs_bazar', nameBn: 'কক্সবাজার', nameEn: "Cox's Bazar", type: 'district', division: 'Chattogram', lat: 21.4272, lng: 92.0058 },
  { id: 'cumilla', nameBn: 'কুমিল্লা', nameEn: 'Cumilla', type: 'district', division: 'Chattogram', lat: 23.4682, lng: 91.1788 },
  { id: 'daudkandi', nameBn: 'দাউদকান্দি (কুমিল্লা)', nameEn: 'Daudkandi, Cumilla', type: 'upazila', division: 'Chattogram', lat: 23.5333, lng: 90.7167 },
  { id: 'laksam', nameBn: 'লাকসাম (কুমিল্লা)', nameEn: 'Laksam, Cumilla', type: 'upazila', division: 'Chattogram', lat: 23.2389, lng: 91.1278 },
  { id: 'chandpur', nameBn: 'চাঁদপুর', nameEn: 'Chandpur', type: 'district', division: 'Chattogram', lat: 23.2321, lng: 90.6631 },
  { id: 'faridganj', nameBn: 'ফরিদগঞ্জ (চাঁদপুর)', nameEn: 'Faridganj, Chandpur', type: 'upazila', division: 'Chattogram', lat: 23.1250, lng: 90.7486 },
  { id: 'hajiganj', nameBn: 'হাজীগঞ্জ (চাঁদপুর)', nameEn: 'Hajiganj, Chandpur', type: 'upazila', division: 'Chattogram', lat: 23.2500, lng: 90.8500 },
  { id: 'matlab_dakshin', nameBn: 'মতলব দক্ষিণ (চাঁদপুর)', nameEn: 'Matlab Dakshin, Chandpur', type: 'upazila', division: 'Chattogram', lat: 23.3500, lng: 90.7083 },
  { id: 'matlab_uttar', nameBn: 'মতলব উত্তর (চাঁদপুর)', nameEn: 'Matlab Uttar, Chandpur', type: 'upazila', division: 'Chattogram', lat: 23.4667, lng: 90.6333 },
  { id: 'shahrasti', nameBn: 'শাহরাস্তি (চাঁদপুর)', nameEn: 'Shahrasti, Chandpur', type: 'upazila', division: 'Chattogram', lat: 23.2167, lng: 90.9500 },
  { id: 'haimchar', nameBn: 'হাইমচর (চাঁদপুর)', nameEn: 'Haimchar, Chandpur', type: 'upazila', division: 'Chattogram', lat: 23.0667, lng: 90.6333 },
  { id: 'kachua', nameBn: 'কচুয়া (চাঁদপুর)', nameEn: 'Kachua, Chandpur', type: 'upazila', division: 'Chattogram', lat: 23.3500, lng: 90.8917 },
  { id: 'brahmanbaria', nameBn: 'ব্রাহ্মণবাড়িয়া', nameEn: 'Brahmanbaria', type: 'district', division: 'Chattogram', lat: 23.9571, lng: 91.1119 },
  { id: 'feni', nameBn: 'ফেনী', nameEn: 'Feni', type: 'district', division: 'Chattogram', lat: 23.0159, lng: 91.3976 },
  { id: 'noakhali', nameBn: 'নোয়াখালী', nameEn: 'Noakhali', type: 'district', division: 'Chattogram', lat: 22.8696, lng: 91.0998 },
  { id: 'lakshmipur', nameBn: 'লক্ষ্মীপুর', nameEn: 'Lakshmipur', type: 'district', division: 'Chattogram', lat: 22.9425, lng: 90.8412 },
  { id: 'khagrachhari', nameBn: 'খাগড়াছড়ি', nameEn: 'Khagrachhari', type: 'district', division: 'Chattogram', lat: 23.1193, lng: 91.9847 },
  { id: 'rangamati', nameBn: 'রাঙ্গামাটি', nameEn: 'Rangamati', type: 'district', division: 'Chattogram', lat: 22.6533, lng: 92.1753 },
  { id: 'bandarban', nameBn: 'বান্দরবান', nameEn: 'Bandarban', type: 'district', division: 'Chattogram', lat: 22.1953, lng: 92.2184 },

  // Barishal Division Districts & Upazilas
  { id: 'barishal', nameBn: 'বরিশাল', nameEn: 'Barishal', type: 'district', division: 'Barishal', lat: 22.7010, lng: 90.3535 },
  { id: 'babuganj', nameBn: 'বাবুগঞ্জ (বরিশাল)', nameEn: 'Babuganj, Barishal', type: 'upazila', division: 'Barishal', lat: 22.8333, lng: 90.3167 },
  { id: 'bakerganj', nameBn: 'বাকেরগঞ্জ (বরিশাল)', nameEn: 'Bakerganj, Barishal', type: 'upazila', division: 'Barishal', lat: 22.5500, lng: 90.3333 },
  { id: 'banaripara', nameBn: 'বানারীপাড়া (বরিশাল)', nameEn: 'Banaripara, Barishal', type: 'upazila', division: 'Barishal', lat: 22.7833, lng: 90.1667 },
  { id: 'gaurnadi', nameBn: 'গৌরনদী (বরিশাল)', nameEn: 'Gaurnadi, Barishal', type: 'upazila', division: 'Barishal', lat: 22.9736, lng: 90.2228 },
  { id: 'wazirpur', nameBn: 'উজিরপুর (বরিশাল)', nameEn: 'Wazirpur, Barishal', type: 'upazila', division: 'Barishal', lat: 22.8167, lng: 90.2500 },
  { id: 'mehendiganj', nameBn: 'মেহেন্দিগঞ্জ (বরিশাল)', nameEn: 'Mehendiganj, Barishal', type: 'upazila', division: 'Barishal', lat: 22.8167, lng: 90.5333 },
  { id: 'muladi', nameBn: 'মুলাদী (বরিশাল)', nameEn: 'Muladi, Barishal', type: 'upazila', division: 'Barishal', lat: 22.9167, lng: 90.4167 },
  { id: 'hizla', nameBn: 'হিজলা (বরিশাল)', nameEn: 'Hizla, Barishal', type: 'upazila', division: 'Barishal', lat: 22.9833, lng: 90.5167 },
  { id: 'patuakhali', nameBn: 'পটুয়াখালী', nameEn: 'Patuakhali', type: 'district', division: 'Barishal', lat: 22.3596, lng: 90.3299 },
  { id: 'kuakata', nameBn: 'কুয়াকাটা (পটুয়াখালী)', nameEn: 'Kuakata, Patuakhali', type: 'area', division: 'Barishal', lat: 21.8167, lng: 90.1167 },
  { id: 'bhola', nameBn: 'ভোলা', nameEn: 'Bhola', type: 'district', division: 'Barishal', lat: 22.6859, lng: 90.6482 },
  { id: 'pirojpur', nameBn: 'পিরোজপুর', nameEn: 'Pirojpur', type: 'district', division: 'Barishal', lat: 22.5841, lng: 89.9720 },
  { id: 'barguna', nameBn: 'বরগুনা', nameEn: 'Barguna', type: 'district', division: 'Barishal', lat: 22.1570, lng: 90.1256 },
  { id: 'jhalokathi', nameBn: 'ঝালকাঠি', nameEn: 'Jhalokathi', type: 'district', division: 'Barishal', lat: 22.6406, lng: 90.1987 },

  // Sylhet Division Districts & Upazilas
  { id: 'sylhet', nameBn: 'সিলেট', nameEn: 'Sylhet', type: 'district', division: 'Sylhet', lat: 24.8949, lng: 91.8687 },
  { id: 'dakshin_surma', nameBn: 'দক্ষিণ সুরমা (সিলেট)', nameEn: 'Dakshin Surma, Sylhet', type: 'upazila', division: 'Sylhet', lat: 24.8500, lng: 91.8833 },
  { id: 'golapganj', nameBn: 'গোলাপগঞ্জ (সিলেট)', nameEn: 'Golapganj, Sylhet', type: 'upazila', division: 'Sylhet', lat: 24.8667, lng: 92.0167 },
  { id: 'beanibazar', nameBn: 'বিয়ানীবাজার (সিলেট)', nameEn: 'Beanibazar, Sylhet', type: 'upazila', division: 'Sylhet', lat: 24.8333, lng: 92.1667 },
  { id: 'moulvibazar', nameBn: 'মৌলভীবাজার', nameEn: 'Moulvibazar', type: 'district', division: 'Sylhet', lat: 24.4829, lng: 91.7774 },
  { id: 'sreemangal', nameBn: 'শ্রীমঙ্গল (মৌলভীবাজার)', nameEn: 'Sreemangal, Moulvibazar', type: 'upazila', division: 'Sylhet', lat: 24.3083, lng: 91.7333 },
  { id: 'habiganj', nameBn: 'হবিগঞ্জ', nameEn: 'Habiganj', type: 'district', division: 'Sylhet', lat: 24.3749, lng: 91.4155 },
  { id: 'sunamganj', nameBn: 'সুনামগঞ্জ', nameEn: 'Sunamganj', type: 'district', division: 'Sylhet', lat: 25.0658, lng: 91.3950 },

  // Rajshahi Division Districts & Upazilas
  { id: 'rajshahi', nameBn: 'রাজশাহী', nameEn: 'Rajshahi', type: 'district', division: 'Rajshahi', lat: 24.3745, lng: 88.6042 },
  { id: 'bogura', nameBn: 'বগুড়া', nameEn: 'Bogura', type: 'district', division: 'Rajshahi', lat: 24.8465, lng: 89.3770 },
  { id: 'sherpur_bogura', nameBn: 'শেরপুর (বগুড়া)', nameEn: 'Sherpur, Bogura', type: 'upazila', division: 'Rajshahi', lat: 24.6667, lng: 89.4167 },
  { id: 'shibganj_bogura', nameBn: 'শিবগঞ্জ (বগুড়া)', nameEn: 'Shibganj, Bogura', type: 'upazila', division: 'Rajshahi', lat: 24.9833, lng: 89.3167 },
  { id: 'pabna', nameBn: 'পাবনা', nameEn: 'Pabna', type: 'district', division: 'Rajshahi', lat: 24.0064, lng: 89.2483 },
  { id: 'ishwardi', nameBn: 'ঈশ্বরদী (পাবনা)', nameEn: 'Ishwardi, Pabna', type: 'upazila', division: 'Rajshahi', lat: 24.1500, lng: 89.0667 },
  { id: 'sirajganj', nameBn: 'সিরাজগঞ্জ', nameEn: 'Sirajganj', type: 'district', division: 'Rajshahi', lat: 24.4534, lng: 89.7008 },
  { id: 'natore', nameBn: 'নাটোর', nameEn: 'Natore', type: 'district', division: 'Rajshahi', lat: 24.4206, lng: 88.9324 },
  { id: 'naogaon', nameBn: 'নওগাঁ', nameEn: 'Naogaon', type: 'district', division: 'Rajshahi', lat: 24.7937, lng: 88.9318 },
  { id: 'joypurhat', nameBn: 'জয়পুরহাট', nameEn: 'Joypurhat', type: 'district', division: 'Rajshahi', lat: 25.1015, lng: 89.0277 },
  { id: 'chapainawabganj', nameBn: 'চাঁপাইনবাবগঞ্জ', nameEn: 'Chapainawabganj', type: 'district', division: 'Rajshahi', lat: 24.5965, lng: 88.2775 },

  // Khulna Division Districts & Upazilas
  { id: 'khulna', nameBn: 'খুলনা', nameEn: 'Khulna', type: 'district', division: 'Khulna', lat: 22.8456, lng: 89.5403 },
  { id: 'jashore', nameBn: 'যশোর', nameEn: 'Jashore', type: 'district', division: 'Khulna', lat: 23.1664, lng: 89.2081 },
  { id: 'kushtia', nameBn: 'কুষ্টিয়া', nameEn: 'Kushtia', type: 'district', division: 'Khulna', lat: 23.9013, lng: 89.1205 },
  { id: 'satkhira', nameBn: 'সাতক্ষীরা', nameEn: 'Satkhira', type: 'district', division: 'Khulna', lat: 22.7185, lng: 89.0705 },
  { id: 'bagerhat', nameBn: 'বাগেরহাট', nameEn: 'Bagerhat', type: 'district', division: 'Khulna', lat: 22.6516, lng: 89.7859 },
  { id: 'jhenaidah', nameBn: 'ঝিনাইদহ', nameEn: 'Jhenaidah', type: 'district', division: 'Khulna', lat: 23.5448, lng: 89.1539 },
  { id: 'chuadanga', nameBn: 'চুয়াডাঙ্গা', nameEn: 'Chuadanga', type: 'district', division: 'Khulna', lat: 23.6402, lng: 88.8418 },
  { id: 'meherpur', nameBn: 'মেহেরপুর', nameEn: 'Meherpur', type: 'district', division: 'Khulna', lat: 23.7622, lng: 88.6318 },
  { id: 'narail', nameBn: 'নড়াইল', nameEn: 'Narail', type: 'district', division: 'Khulna', lat: 23.1725, lng: 89.5127 },
  { id: 'magura', nameBn: 'মাগুরা', nameEn: 'Magura', type: 'district', division: 'Khulna', lat: 23.4873, lng: 89.4199 },

  // Rangpur Division Districts
  { id: 'rangpur', nameBn: 'রংপুর', nameEn: 'Rangpur', type: 'district', division: 'Rangpur', lat: 25.7439, lng: 89.2752 },
  { id: 'dinajpur', nameBn: 'দিনাজপুর', nameEn: 'Dinajpur', type: 'district', division: 'Rangpur', lat: 25.6217, lng: 88.6355 },
  { id: 'gaibandha', nameBn: 'গাইবান্ধা', nameEn: 'Gaibandha', type: 'district', division: 'Rangpur', lat: 25.3288, lng: 89.5406 },
  { id: 'kurigram', nameBn: 'কুড়িগ্রাম', nameEn: 'Kurigram', type: 'district', division: 'Rangpur', lat: 25.8054, lng: 89.6362 },
  { id: 'lalmonirhat', nameBn: 'লালমনিরহাট', nameEn: 'Lalmonirhat', type: 'district', division: 'Rangpur', lat: 25.9923, lng: 89.2847 },
  { id: 'nilphamari', nameBn: 'নীলফামারী', nameEn: 'Nilphamari', type: 'district', division: 'Rangpur', lat: 25.9318, lng: 88.8560 },
  { id: 'panchagarh', nameBn: 'পঞ্চগড়', nameEn: 'Panchagarh', type: 'district', division: 'Rangpur', lat: 26.3411, lng: 88.5542 },
  { id: 'thakurgaon', nameBn: 'ঠাকুরগাঁও', nameEn: 'Thakurgaon', type: 'district', division: 'Rangpur', lat: 26.0337, lng: 88.4617 },

  // Mymensingh Division Districts
  { id: 'mymensingh', nameBn: 'ময়মনসিংহ', nameEn: 'Mymensingh', type: 'district', division: 'Mymensingh', lat: 24.7471, lng: 90.4203 },
  { id: 'jamalpur', nameBn: 'জামালপুর', nameEn: 'Jamalpur', type: 'district', division: 'Mymensingh', lat: 24.9375, lng: 89.9378 },
  { id: 'netrokona', nameBn: 'নেত্রকোণা', nameEn: 'Netrokona', type: 'district', division: 'Mymensingh', lat: 24.8709, lng: 90.7279 },
  { id: 'sherpur', nameBn: 'শেরপুর', nameEn: 'Sherpur', type: 'district', division: 'Mymensingh', lat: 25.0205, lng: 90.0153 },
];

// Build Map for O(1) Quick Lookup by Any Variant (English or Bengali)
export const BANGLADESH_LOCATIONS = {};
ALL_LOCATIONS_LIST.forEach((loc) => {
  const enKey = loc.nameEn.toLowerCase();
  const bnKey = loc.nameBn.toLowerCase();
  const idKey = loc.id.toLowerCase();
  const cleanEn = loc.nameEn.split(',')[0].toLowerCase().trim();
  const cleanBn = loc.nameBn.split('(')[0].toLowerCase().trim();

  const data = { en: loc.nameEn, bn: loc.nameBn, lat: loc.lat, lng: loc.lng };
  BANGLADESH_LOCATIONS[enKey] = data;
  BANGLADESH_LOCATIONS[bnKey] = data;
  BANGLADESH_LOCATIONS[idKey] = data;
  BANGLADESH_LOCATIONS[cleanEn] = data;
  BANGLADESH_LOCATIONS[cleanBn] = data;
});

// Coordinate lookup by area name (supports English and Bengali)
export function getCoordinatesForArea(areaName) {
  if (!areaName || areaName === 'All') return null;
  const clean = areaName.toLowerCase().trim();

  // 1. Exact match
  if (BANGLADESH_LOCATIONS[clean]) {
    return { lat: BANGLADESH_LOCATIONS[clean].lat, lng: BANGLADESH_LOCATIONS[clean].lng };
  }

  // 2. Token match (e.g. "Savar" from "Savar, Dhaka")
  const tokens = clean.split(/[,–—\(\)\/]+/).map((t) => t.trim()).filter(Boolean);
  for (const token of tokens) {
    if (BANGLADESH_LOCATIONS[token]) {
      return { lat: BANGLADESH_LOCATIONS[token].lat, lng: BANGLADESH_LOCATIONS[token].lng };
    }
  }

  // 3. Longest substring match (specific area matches before broad)
  const sortedKeys = Object.keys(BANGLADESH_LOCATIONS).sort((a, b) => b.length - a.length);
  for (const key of sortedKeys) {
    if (clean.includes(key) || key.includes(clean)) {
      return { lat: BANGLADESH_LOCATIONS[key].lat, lng: BANGLADESH_LOCATIONS[key].lng };
    }
  }

  // Fallback to Dhaka center if unresolved
  return { lat: 23.8103, lng: 90.4125 };
}

// Save selected area permanently
export async function savePersistedArea(areaName, coords = null) {
  try {
    const dataToSave = {
      name: areaName,
      coords: coords || getCoordinatesForArea(areaName),
      updatedAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(SAVED_AREA_STORAGE_KEY, JSON.stringify(dataToSave));
    return dataToSave;
  } catch (err) {
    console.error('Failed to save area:', err);
  }
}

// Get saved area from storage
export async function getPersistedArea() {
  try {
    const raw = await AsyncStorage.getItem(SAVED_AREA_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Failed to get saved area:', err);
  }
  return null;
}

// Fast & Accurate GPS Location Detection
export async function getCurrentCoordinates() {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return {
        hasPermission: false,
        coords: null,
        error: 'Permission denied',
      };
    }

    // High accuracy with fallback
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    if (location && location.coords) {
      let resolvedAddress = 'জিপিএস লোকেশন';
      try {
        const reverse = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });

        if (reverse && reverse.length > 0) {
          const r = reverse[0];
          const candidate = r.subregion || r.district || r.city || r.name;
          if (candidate) {
            resolvedAddress = candidate;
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

// Real Road Driving Distance & Duration using Open Source Routing Machine (OSRM)
export async function getRoadDistance(originCoords, destCoords) {
  if (!originCoords?.lat || !originCoords?.lng || !destCoords?.lat || !destCoords?.lng) {
    return null;
  }
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${originCoords.lng},${originCoords.lat};${destCoords.lng},${destCoords.lat}?overview=false`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.routes && data.routes.length > 0) {
      const route = data.routes[0];
      return {
        distanceKm: Number((route.distance / 1000).toFixed(1)),
        durationMin: Math.round(route.duration / 60),
      };
    }
  } catch (err) {
    // Return null on offline or network issue
  }
  return null;
}
