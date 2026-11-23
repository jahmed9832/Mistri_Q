// Mistri_Q Mobile App Configuration

// Official Production API Domain (Vercel Serverless Backend)
export const PRODUCTION_API_URL = 'https://mistriq.vercel.app';

// Local Wi-Fi LAN IP for testing offline or local backend development
export const LOCAL_DEV_API_URL = 'http://192.168.0.198:5000';

// Permanent Default: Always points to your live website domain
export const DEFAULT_API_URL = PRODUCTION_API_URL;

export const AREAS = [
  'All',
  // Dhaka City & Prominent Hubs
  'Mirpur',
  'Uttara',
  'Dhanmondi',
  'Mohammadpur',
  'Gulshan',
  'Banani',
  'Tejgaon',
  'Badda',
  'Rampura',
  'Jatrabari',
  'Motijheel',
  'Gabtoli',
  // Dhaka Division Districts
  'Dhaka',
  'Gazipur',
  'Narayanganj',
  'Narsingdi',
  'Tangail',
  'Kishoreganj',
  'Manikganj',
  'Munshiganj',
  'Faridpur',
  'Gopalganj',
  'Madaripur',
  'Rajbari',
  'Shariatpur',
  // Chattogram Division Districts
  'Chittagong',
  "Cox's Bazar",
  'Cumilla',
  'Chandpur',
  'Brahmanbaria',
  'Feni',
  'Noakhali',
  'Lakshmipur',
  'Khagrachhari',
  'Rangamati',
  'Bandarban',
  // Sylhet Division Districts
  'Sylhet',
  'Moulvibazar',
  'Habiganj',
  'Sunamganj',
  // Rajshahi Division Districts
  'Rajshahi',
  'Bogura',
  'Pabna',
  'Sirajganj',
  'Natore',
  'Naogaon',
  'Joypurhat',
  'Chapainawabganj',
  // Rangpur Division Districts
  'Rangpur',
  'Dinajpur',
  'Gaibandha',
  'Kurigram',
  'Lalmonirhat',
  'Nilphamari',
  'Panchagarh',
  'Thakurgaon',
  // Khulna Division Districts
  'Khulna',
  'Jashore',
  'Kushtia',
  'Jhenaidah',
  'Satkhira',
  'Bagerhat',
  'Chuadanga',
  'Magura',
  'Meherpur',
  'Narail',
  // Barishal Division Districts
  'Barishal',
  'Bhola',
  'Patuakhali',
  'Pirojpur',
  'Barguna',
  'Jhalokathi',
  // Mymensingh Division Districts
  'Mymensingh',
  'Jamalpur',
  'Netrokona',
  'Sherpur',
];

export const CATEGORIES = [
  { name: 'All', label: 'সকল পেশা ও কাজের মিস্ত্রি', icon: 'apps', symbol: '🛠️' },
  { name: 'Raj Mistri', label: 'রাজ মিস্ত্রি', icon: 'masonry', symbol: '🧱', desc: 'গাঁথুনি, প্লাস্টার, আরসিসি ঢালাই' },
  { name: 'Kath Mistri', label: 'কাঠ মিস্ত্রি', icon: 'saw', symbol: '🪚', desc: 'দরজা-জানালা, ক্যাবিনেট, ফার্নিচার' },
  { name: 'Pipe Mistri', label: 'পাইপ মিস্ত্রি (প্লাম্বার)', icon: 'plumbing', symbol: '🔧', desc: 'পাম্প, লিকেজ, বাথরুম ফিটিংস' },
  { name: 'Electric Mistri', label: 'ইলেকট্রিক মিস্ত্রি', icon: 'flash', symbol: '⚡', desc: 'ওয়্যারিং, ডিবি বোর্ড, শর্ট সার্কিট' },
  { name: 'Car Mechanic', label: 'গাড়ি ও মোটর মেকানিক', icon: 'car', symbol: '🚗', desc: 'ইঞ্জিন টিউন-আপ, সাসপেনশন, ব্রেকডাউন' },
  { name: 'AC Mistri', label: 'এসি টেকনিশিয়ান', icon: 'snow', symbol: '❄️', desc: 'ওয়াশ, গ্যাস রিফিল, লিকেজ মেরামত' },
  { name: 'Day Labour', label: 'দিনমজুর ও নির্মাণ সহযোগী', icon: 'people', symbol: '⛏️', desc: 'মালামাল লোডিং/আনলোডিং, হেল্পার' },
  { name: 'Tiles & Marble Mistri', label: 'টাইলস ও মার্বেল মিস্ত্রি', icon: 'tiles', symbol: '📐', desc: 'ফ্লোর লেভেলিং, টাইলস ও মার্বেল' },
  { name: 'Painter Mistri', label: 'রং মিস্ত্রি', icon: 'paint-roller', symbol: '🎨', desc: 'পুটি, ওয়েদার কোট, কালার পেইন্টিং' },
  { name: 'Welder / Iron Mistri', label: 'ওয়েল্ডার ও গ্রিল মিস্ত্রি', icon: 'welder', symbol: '⚙️', desc: 'গ্রিল, কলাপসিবল গেট, মেটাল কাজ' },
];

export const SHIFTS = [
  'Full Day (8 AM - 5 PM)',
  'Morning (8 AM - 1 PM)',
  'Afternoon (1 PM - 6 PM)',
];

// Website Brand Palette (Identical to Mistri_Q Web)
export const THEME = {
  primary: '#0A5C36',         // Deep Forest Green
  primaryDark: '#074729',     // Hover/Dark Green
  primaryLight: '#EBF7EE',    // Subtle Mint Green
  primaryBorder: '#86efac',   // Light Emerald Border
  accent: '#10B981',          // Vibrant Emerald Dot/Check
  accentMint: '#D1FAE5',      // Mint Badge
  amber: '#F59E0B',           // Amber Gold
  amberLight: '#FEF3C7',
  secondary: '#0F172A',       // Slate 900
  background: '#F8FAFC',      // Slate 50
  surface: '#FFFFFF',         // Crisp White
  text: '#0F172A',            // Slate 900
  textSecondary: '#475569',   // Slate 600
  textMuted: '#64748B',       // Slate 500
  border: '#E2E8F0',          // Slate 200
  danger: '#EF4444',
  warning: '#F59E0B',
};
