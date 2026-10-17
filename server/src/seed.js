import bcrypt from 'bcryptjs';
import { User } from './models/User.js';
import { MistriProfile } from './models/MistriProfile.js';
import { Hire } from './models/Hire.js';

// Sample Mistris data with realistic GPS coordinates
const sampleMistris = [
  {
    name: 'মোঃ রফিকুল ইসলাম (Md. Rafiqul Islam)',
    email: 'rafiq.rajmistri@mistriq.com',
    phone: '+8801712345678',
    category: 'Raj Mistri',
    dailyRate: 900,
    hourlyRate: 150,
    experienceYears: 14,
    city: 'Dhaka',
    area: 'Mirpur-10',
    address: 'সেকশন ১০, ব্লক সি, মিরপুর, ঢাকা',
    coordinates: { lat: 23.8069, lng: 90.3687 },
    skills: ['ইট গাঁথুনি (Brick Laying)', 'আরসিসি ঢালাই (RCC)', 'প্লাস্টার', 'বাউন্ডারি ওয়াল'],
    shifts: ['Full Day (8 AM - 5 PM)', 'Morning (8 AM - 1 PM)'],
    days: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    bio: '১৪ বছরের অভিজ্ঞ রাজ মিস্ত্রি। বাসা-বাড়ি নির্মাণ, ছাদ ঢালাই ও দেয়াল প্লাস্টারের কাজ যত্নসহকারে করি।',
    rating: 4.9,
    reviewCount: 38,
    totalHires: 42,
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80',
  },
  {
    name: 'বাবুল চন্দ্র দাস (Babul Chandra Das)',
    email: 'babul.carpenter@mistriq.com',
    phone: '+8801819876543',
    category: 'Kath Mistri',
    dailyRate: 850,
    hourlyRate: 140,
    experienceYears: 11,
    city: 'Dhaka',
    area: 'Dhanmondi',
    address: 'শংকর, ধানমন্ডি, ঢাকা',
    coordinates: { lat: 23.7461, lng: 90.3742 },
    skills: ['দরজা-জানালা ফিটিং', 'ফার্নিচার মেরামত', 'ক্যাবিনেট তৈরি', 'কাঠের পলিশ'],
    shifts: ['Full Day (8 AM - 5 PM)', 'Afternoon (1 PM - 6 PM)'],
    days: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    bio: 'আধুনিক কাঠমিস্ত্রির সব কাজ ও পুরনো ফার্নিচার একদম নতুনের মতো মেরামত করি।',
    rating: 4.8,
    reviewCount: 29,
    totalHires: 35,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
  },
  {
    name: 'জহিরুল আলম (Zahirul Alam)',
    email: 'zahir.plumber@mistriq.com',
    phone: '+8801911223344',
    category: 'Pipe Mistri',
    dailyRate: 750,
    hourlyRate: 120,
    experienceYears: 8,
    city: 'Dhaka',
    area: 'Uttara',
    address: 'সেক্টর ৪, উত্তরা, ঢাকা',
    coordinates: { lat: 23.8759, lng: 90.3795 },
    skills: ['পাইপ লিকেজ বন্ধ', 'বেসিন ও কমোড ফিটিংস', 'গিজার ইনস্টলেশন', 'পানির পাম্প সার্ভিস'],
    shifts: ['Full Day (8 AM - 5 PM)', 'Emergency Immediate'],
    days: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    bio: 'বাথরুম ও কিচেন স্যানিটারি লাইনের যেকোনো সমস্যা ও জরুরি পানির লাইনের সার্ভিস দিতে প্রস্তুত।',
    rating: 4.9,
    reviewCount: 54,
    totalHires: 61,
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80',
  },
  {
    name: 'সুমন হাওলাদার (Suman Hawlader)',
    email: 'suman.electric@mistriq.com',
    phone: '+8801722334455',
    category: 'Electric Mistri',
    dailyRate: 800,
    hourlyRate: 130,
    experienceYears: 10,
    city: 'Dhaka',
    area: 'Mohammadpur',
    address: 'নূরজাহান রোড, মোহাম্মদপুর, ঢাকা',
    coordinates: { lat: 23.7658, lng: 90.3584 },
    skills: ['হাউজ ওয়্যারিং', 'শর্ট সার্কিট ফিক্স', 'সার্কিট ব্রেকার চেঞ্জ', 'আইপিএস কানেকশন'],
    shifts: ['Full Day (8 AM - 5 PM)', 'Morning (8 AM - 1 PM)', 'Emergency Immediate'],
    days: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    bio: 'সার্টিফায়েড ইলেকট্রিশিয়ান। ১০০% নিরাপদ ইলেকট্রিক ওয়্যারিং ও ফল্ট সমাধান।',
    rating: 4.9,
    reviewCount: 64,
    totalHires: 72,
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&auto=format&fit=crop&q=80',
  },
  {
    name: 'ওস্তাদ কবির হোসেন (Master Kabir Hossain)',
    email: 'kabir.mechanic@mistriq.com',
    phone: '+8801533445566',
    category: 'Car Mechanic',
    dailyRate: 1100,
    hourlyRate: 180,
    experienceYears: 16,
    city: 'Dhaka',
    area: 'Tejgaon Industrial Area',
    address: 'তেজগাঁও ট্রাক স্ট্যান্ডের কাছে, ঢাকা',
    coordinates: { lat: 23.7600, lng: 90.3950 },
    skills: ['ইঞ্জিন টিউনিং', 'ব্রেক ও সাসপেনশন মেরামত', 'গিয়ার বক্স ফল্ট', 'অন-রোড জরুরি উদ্ধার'],
    shifts: ['Full Day (8 AM - 5 PM)', 'Emergency Immediate'],
    days: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    bio: '১৬ বছরের অভিজ্ঞ কার মেকানিক। রাস্তায় গাড়ি নষ্ট হলে অন-স্পট জরুরি সার্ভিসে প্রস্তুত।',
    rating: 5.0,
    reviewCount: 78,
    totalHires: 89,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
  },
  {
    name: 'তারেক মাহমুদ (Tarek Mahmud)',
    email: 'tarek.ac@mistriq.com',
    phone: '+8801744556677',
    category: 'AC Mistri',
    dailyRate: 1000,
    hourlyRate: 160,
    experienceYears: 7,
    city: 'Dhaka',
    area: 'Gulshan',
    address: 'গুলশান-১, ঢাকা',
    coordinates: { lat: 23.7925, lng: 90.4078 },
    skills: ['এসি মাস্টার ওয়াশ', 'গ্যাস রিফিল', 'কম্প্রেসার মেরামত', 'ইনভার্টার এসি ইন্সটলেশন'],
    shifts: ['Full Day (8 AM - 5 PM)', 'Afternoon (1 PM - 6 PM)'],
    days: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    bio: 'জেনারেল, গ্রি, মিডিয়া সব ব্র্যান্ডের ইনভার্টার ও নন-ইনভার্টার এসি সার্ভিসিং স্পেশালিস্ট।',
    rating: 4.7,
    reviewCount: 42,
    totalHires: 49,
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop&q=80',
  },
  {
    name: 'সোহরাব মিয়া (Sohrab Mia)',
    email: 'sohrab.labour@mistriq.com',
    phone: '+8801855667788',
    category: 'Day Labour',
    dailyRate: 600,
    hourlyRate: 90,
    experienceYears: 6,
    city: 'Dhaka',
    area: 'Gabtoli',
    address: 'গাবতলী বাস টার্মিনাল সংলগ্ন, ঢাকা',
    coordinates: { lat: 23.7844, lng: 90.3458 },
    skills: ['নির্মাণ সামগ্রী লোডিং-আনলোডিং', 'মাটি কাটা ও সমান করা', 'বাসা বদলের মালপত্র স্থানান্তর', 'ভারী কাজ'],
    shifts: ['Full Day (8 AM - 5 PM)', 'Morning (8 AM - 1 PM)'],
    days: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    bio: 'পরিশ্রমী ও বিশ্বস্ত দিনমজুর। যেকোনো ভারী নির্মাণ ও লোড-আনলোড কাজের নির্ভরযোগ্য সহযোগী।',
    rating: 4.8,
    reviewCount: 22,
    totalHires: 25,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
  },
  {
    name: 'আব্দুল কাদের (Abdul Kader)',
    email: 'kader.tiles@mistriq.com',
    phone: '+8801966778899',
    category: 'Tiles & Marble Mistri',
    dailyRate: 950,
    hourlyRate: 150,
    experienceYears: 12,
    city: 'Dhaka',
    area: 'Badda',
    address: 'মধ্য বাড্ডা, ঢাকা',
    coordinates: { lat: 23.7806, lng: 90.4267 },
    skills: ['ফ্লোর টাইলস ফিটিং', 'বাথরুম ও কিচেন ওয়াল টাইলস', 'মার্বেল পাথর কাটিং ও গ্রাইন্ডিং', 'গ্রাউটিং'],
    shifts: ['Full Day (8 AM - 5 PM)'],
    days: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    bio: 'আন্তর্জাতিক মানের নিখুঁত টাইলস ও মার্বেল কাটিং ও ফিটিংসের দক্ষ কারিগর।',
    rating: 4.9,
    reviewCount: 35,
    totalHires: 39,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  },
  {
    name: 'জাহাঙ্গীর আলম (Jahangir Alam)',
    email: 'jahangir.painter@mistriq.com',
    phone: '+8801788776655',
    category: 'Painter Mistri',
    dailyRate: 700,
    hourlyRate: 120,
    experienceYears: 9,
    city: 'Dhaka',
    area: 'Rampura',
    address: 'বনশ্রী, রামপুরা, ঢাকা',
    coordinates: { lat: 23.7612, lng: 90.4194 },
    skills: ['ওয়াল পুটি স্মুথিং', 'প্লাস্টিক পেইন্ট', 'ওয়েদারকোট', 'টেক্সচার ডিজাইন'],
    shifts: ['Full Day (8 AM - 5 PM)', 'Morning (8 AM - 1 PM)', 'Afternoon (1 PM - 6 PM)'],
    days: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    bio: 'পরিচ্ছন্ন রঙের কাজ। রঙ করার আগে কোনো দাগ বা ময়লা থাকবে না।',
    rating: 4.8,
    reviewCount: 31,
    totalHires: 36,
    avatar: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=200&auto=format&fit=crop&q=80',
  },
  {
    name: 'ফারুক আহমেদ (Faruk Ahmed)',
    email: 'faruk.welder@mistriq.com',
    phone: '+8801622338899',
    category: 'Welder / Iron Mistri',
    dailyRate: 850,
    hourlyRate: 140,
    experienceYears: 13,
    city: 'Dhaka',
    area: 'Jatrabari',
    address: 'সায়েদাবাদ, যাত্রাবাড়ী, ঢাকা',
    coordinates: { lat: 23.7118, lng: 90.4339 },
    skills: ['বারান্দার গ্রিল তৈরি', 'এসএস গেট', 'টিন শেড ওয়েল্ডিং', 'লোহার দরজা মেরামত'],
    shifts: ['Full Day (8 AM - 5 PM)', 'Morning (8 AM - 1 PM)'],
    days: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    bio: 'মজবুত ওয়েল্ডিং ও আধুনিক গ্রিল ফিটিংস স্পেশালিস্ট।',
    rating: 4.8,
    reviewCount: 26,
    totalHires: 28,
    avatar: 'https://images.unsplash.com/photo-1513956589380-bad6acb9b9d4?w=200&auto=format&fit=crop&q=80',
  },
  {
    name: 'আলেয়া বেগম (Aleya Begum)',
    email: 'aleya.bua@mistriq.com',
    phone: '+8801733445566',
    category: 'Kajer Bua',
    dailyRate: 450,
    hourlyRate: 80,
    experienceYears: 12,
    city: 'Dhaka',
    area: 'Mirpur',
    address: 'সেকশন ১০, মিরপুর, ঢাকা',
    coordinates: { lat: 23.8069, lng: 90.3687 },
    skills: ['পার্ট-টাইম রান্নাবান্না', 'ঘর মোছা ও ঝাড়ু', 'থালাবাসন ধোয়া', 'কাপড় পরিষ্কার ও আয়রন'],
    shifts: ['Morning (8 AM - 1 PM)', 'Afternoon (1 PM - 6 PM)'],
    days: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    bio: 'বিশ্বস্ত ও অভিজ্ঞ গৃহকর্মী। সুস্বাদু বাঙালি রান্নাবান্না এবং পরিচ্ছন্নতার কাজে যত্নবান। এনআইডি যাচাইকৃত।',
    rating: 4.9,
    reviewCount: 38,
    totalHires: 45,
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80',
  },
  {
    name: 'রাশিদা আক্তার (Rashida Akter)',
    email: 'rashida.helper@mistriq.com',
    phone: '+8801911223344',
    category: 'Kajer Bua',
    dailyRate: 700,
    hourlyRate: 100,
    experienceYears: 9,
    city: 'Dhaka',
    area: 'Dhanmondi',
    address: 'রোড ৭/এ, ধানমন্ডি, ঢাকা',
    coordinates: { lat: 23.7461, lng: 90.3742 },
    skills: ['ফুল-টাইম গৃহস্থালি সাহায্য', 'বাবুর্চি ও স্পেশাল রান্না', 'শিশু ও বয়স্কদের যত্ন', 'বাসার সামগ্রিক ব্যবস্থাপনা'],
    shifts: ['Full Day (8 AM - 5 PM)', 'Morning (8 AM - 1 PM)'],
    days: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    bio: 'ফুল-টাইম ও পার্ট-টাইম কাজের জন্য সৎ ও দায়িত্বশীল। উন্নত রান্না ও গৃহস্থালির যেকোনো দায়িত্ব বিশ্বস্ততার সাথে পালন করি।',
    rating: 4.9,
    reviewCount: 44,
    totalHires: 52,
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
  }
];

export async function seedDatabase() {
  try {
    const adminEmail = (process.env.ADMIN_EMAIL || 'jahmed9832@gmail.com').toLowerCase();
    const adminPasswordPlain = process.env.ADMIN_PASSWORD || 'Admin@MistriQ2026!';
    const adminPasswordHashed = await bcrypt.hash(adminPasswordPlain, 10);
    const defaultHashedPassword = await bcrypt.hash('MistriQ@2026', 10);

    // 1. Ensure Super Admin (Strictly jahmed9832@gmail.com)
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      admin = await User.create({
        name: 'Super Admin (J. Ahmed)',
        email: adminEmail,
        phone: '+8801700000001',
        password: adminPasswordHashed,
        role: 'admin',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      });
      console.log(`[Seed] Super Admin created for: ${adminEmail}`);
    } else {
      admin.role = 'admin';
      admin.password = adminPasswordHashed;
      await admin.save();
    }

    // 2. Ensure Sample Customer
    let demoCustomer = await User.findOne({ email: 'client@mistriq.com' });
    if (!demoCustomer) {
      demoCustomer = await User.create({
        name: 'Tanvir Ahmed',
        email: 'client@mistriq.com',
        phone: '+8801811223344',
        password: defaultHashedPassword,
        role: 'customer',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      });
    }

    // 3. Insert or update all sample mistris
    for (const item of sampleMistris) {
      let existingUser = await User.findOne({ email: item.email });
      if (!existingUser) {
        existingUser = await User.create({
          name: item.name,
          email: item.email,
          phone: item.phone,
          password: defaultHashedPassword,
          role: 'mistri',
          avatar: item.avatar,
        });

        const profile = await MistriProfile.create({
          user: existingUser._id,
          name: item.name,
          phone: item.phone,
          category: item.category,
          dailyRate: item.dailyRate,
          hourlyRate: item.hourlyRate,
          experienceYears: item.experienceYears,
          location: {
            city: item.city,
            area: item.area,
            address: item.address,
            coordinates: item.coordinates,
          },
          skills: item.skills,
          availability: {
            days: item.days,
            shifts: item.shifts,
          },
          bio: item.bio,
          rating: item.rating,
          reviewCount: item.reviewCount,
          totalHires: item.totalHires,
          avatar: item.avatar,
          isVerified: true,
          isAvailable: true,
        });
        console.log(`[Seed] Created profile for: ${item.name} (${item.category})`);

        if (item.category === 'Raj Mistri') {
          await Hire.create({
            customer: demoCustomer._id,
            customerName: demoCustomer.name,
            customerPhone: demoCustomer.phone,
            customerEmail: demoCustomer.email,
            mistri: profile._id,
            mistriName: profile.name,
            mistriPhone: profile.phone,
            category: profile.category,
            scheduledDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
            scheduledShift: 'Full Day (8 AM - 5 PM)',
            agreedRate: profile.dailyRate,
            rateType: 'daily',
            location: 'Mirpur DOHS, Dhaka',
            workDescription: 'Boundary wall crack repair and cement plastering',
            status: 'confirmed',
            actionTaken: 'Direct Call / Contact Revealed',
          });
        }
      }
    }

    console.log('[Seed] Mistri_Q database sync completed successfully!');
  } catch (error) {
    console.error('[Seed] Error seeding database:', error);
  }
}
