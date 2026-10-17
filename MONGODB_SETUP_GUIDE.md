# 🍃 MongoDB কানেকশন গাইড (MongoDB Connection Guide)

Mistri_Q প্ল্যাটফর্মে আপনি **MongoDB Atlas (ক্লাউড ফ্রি ডাটাবেস)** অথবা **লোকাল MongoDB Compass** দুটিই রিয়েল-টাইমে সহজে কানেক্ট করতে পারেন। নিচে খুব সহজ ধাপে ব্যাখ্যা করা হলো:

---

## অপশন ১: MongoDB Atlas (ক্লাউড ডাটাবেস - ফ্রি ও যেকোনো স্থান থেকে অ্যাক্সেসযোগ্য) — সবচেয়ে জনপ্রিয়

MongoDB Atlas এ ফ্রি ডাটাবেস তৈরি করতে মাত্র ৩ মিনিট সময় লাগে:

1. **অ্যাকাউন্ট তৈরি করুন**: 
   - [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) এ যান এবং একটি ফ্রি অ্যাকাউন্ট খুলুন।
2. **ফ্রি ক্লাস্টার তৈরি করুন (Free M0 Cluster)**:
   - "Deploy a database" এ ক্লিক করে **M0 Free** অপশনটি নির্বাচন করুন।
   - Provider হিসেবে AWS বা Google Cloud এবং অঞ্চল হিসেবে `Singapore (ap-southeast-1)` বা কাছাকাছি রিজিয়ন নির্বাচন করুন।
3. **ডাটাবেস ইউজার ও পাসওয়ার্ড তৈরি করুন (Database User)**:
   - Security ➡️ **Database Access** এ যান।
   - **Add New Database User** এ ক্লিক করুন।
   - একটি Username দিন (যেমন: `mistri_admin`) এবং একটি সুরক্ষিত Password দিন (যেমন: `MistriQPass123`).
   - Built-in Role: **Read and write to any database** দিন।
4. **নেটওয়ার্ক অ্যাক্সেস দিন (IP Access)**:
   - Security ➡️ **Network Access** এ যান।
   - **Add IP Address** এ ক্লিক করে **Allow Access from Anywhere (`0.0.0.0/0`)** সিলেক্ট করে কনফার্ম করুন (যাতে যেকোনো ওয়াইফাই বা ইন্টারনেট থেকে ডাটাবেস কানেক্ট হতে পারে)।
5. **কানেকশন স্ট্রিং কপি করুন (Get Connection URI)**:
   - "Databases" ট্যাবে এসে আপনার ক্লাস্টারের পাশে **Connect** বাটনে ক্লিক করুন।
   - **Drivers (Node.js)** সিলেক্ট করুন।
   - আপনি নিচের মতো একটি স্ট্রিং পাবেন:
     ```text
     mongodb+srv://mistri_admin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
     ```
   - `<password>` এর জায়গায় আপনার দেওয়া পাসওয়ার্ডটি বসান এবং ডাটাবেসের নাম `mistri_q` যোগ করুন:
     ```text
     mongodb+srv://mistri_admin:MistriQPass123@cluster0.xxxxx.mongodb.net/mistri_q?retryWrites=true&w=majority
     ```
6. **Mistri_Q তে কানেক্ট করুন**:
   - আপনার প্রজেক্টের `d:\Mistri_Q\server\.env` ফাইলটি খুলুন।
   - `MONGODB_URI` এর লাইনে আপনার Atlas URI টি বসিয়ে সেভ করুন:
     ```env
     PORT=5000
     MONGODB_URI=mongodb+srv://mistri_admin:MistriQPass123@cluster0.xxxxx.mongodb.net/mistri_q?retryWrites=true&w=majority
     JWT_SECRET=mistri_q_super_secret_jwt_key_2026_secure
     ADMIN_EMAIL=jahmed9832@gmail.com
     ADMIN_PASSWORD=Admin@MistriQ2026!
     ```
   - সার্ভার রিস্টার্ট দিন: সার্ভার স্বয়ংক্রিয়ভাবে ক্লাউড ডাটাবেসে কানেক্ট হয়ে যাবে এবং আপনার সব তথ্য রিয়েল-টাইমে স্থায়ীভাবে ক্লাউডে সেভ হবে!

---

## অপশন ২: লোকাল MongoDB Compass (আপনার কম্পিউটারে)

আপনার কম্পিউটারে যদি MongoDB কমিউনিটি সার্ভার ইনস্টল করা থাকে:
1. `server/.env` ফাইলে লিখুন:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/mistri_q
   ```
2. MongoDB Compass অ্যাপ খুলে কানেক্ট স্ট্রিং দিন: `mongodb://127.0.0.1:27017`।
3. আপনি `mistri_q` ডাটাবেসের ভেতর ৩টি কালেকশন দেখতে পাবেন:
   - `users` (ইউজারদের এনক্রিপ্ট করা পাসওয়ার্ড ও রোল)
   - `mistriprofiles` (কারিগরদের ক্যাটাগরি, দৈনিক রেট, জিপিএস কোঅর্ডিনেটস)
   - `hires` (কে কাকে হায়ার করলো, মোবাইল নম্বর ও অডিট লগ)

---

## 🛡️ বিল্ট-ইন জিরো-ক্র্যাশ মেমোরি ফলব্যাক
যদি কোনো কারণে ইন্টারনেট না থাকে বা আপনি এখনো ক্লাউড ডাটাবেসের ইউআরআই না দিয়ে থাকেন, তবে **Mistri_Q স্বয়ংক্রিয়ভাবে ইন-মেমোরি মোডে চলবে**। ফলে কোনো সেটআপ ছাড়াও প্ল্যাটফর্মের কোনো ফিচার ক্র্যাশ করবে না!
