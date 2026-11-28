import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './db.js';
import { seedDatabase } from './seed.js';

import authRoutes from './routes/authRoutes.js';
import mistriRoutes from './routes/mistriRoutes.js';
import hireRoutes from './routes/hireRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { SystemConfig } from './models/SystemConfig.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Security hardening: hide server tech stack
app.disable('x-powered-by');

// Security Headers Middleware
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static uploads folder for profile pictures
const uploadsPath = path.resolve('uploads');
app.use('/uploads', express.static(uploadsPath));

// Database connection middleware (ensures DB is connected BEFORE hitting any route)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('[Mistri_Q DB Middleware Error]', err.message);
    res.status(503).json({
      error: true,
      message: 'ডাটাবেস কানেকশন পেতে সমস্যা হচ্ছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।',
      detail: err.message,
    });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/mistris', mistriRoutes);
app.use('/api/hires', hireRoutes);
app.use('/api/admin', adminRoutes);

// Public system config (Used by mobile app and website)
app.get('/api/config', async (req, res) => {
  try {
    let config = await SystemConfig.findOne({ key: 'main_config' }).lean();
    if (!config) {
      config = {
        apiUrl: 'https://mistriq.vercel.app',
        websiteUrl: 'https://mistriq.vercel.app',
        helpline: '01406791944',
      };
    }
    res.json(config);
  } catch (err) {
    res.json({
      apiUrl: 'https://mistriq.vercel.app',
      websiteUrl: 'https://mistriq.vercel.app',
      helpline: '01406791944',
    });
  }
});

// App version & In-App APK update checker (For direct download outside Play Store)
app.get('/api/app-version', async (req, res) => {
  try {
    const config = await SystemConfig.findOne({ key: 'main_config' }).lean();
    res.json({
      latestVersion: config?.latestAppVersion || '1.0.2',
      minRequiredVersion: config?.minRequiredVersion || '1.0.0',
      apkUrl: config?.apkDownloadUrl || 'https://github.com/jahmed9832/Mistri_Q/releases/latest/download/Mistri_Q.apk',
      releaseNotes: config?.appReleaseNotes || 'ফিল্টার, বাজেট ও উন্মুক্ত কাজের পোস্ট ফর্ম কিবোর্ড অপটিমাইজেশন এবং সার্চ হিস্ট্রি পারসিস্টেন্স ফিক্স।',
      forceUpdate: config?.forceUpdate !== undefined ? config.forceUpdate : false,
    });
  } catch (err) {
    res.json({
      latestVersion: '1.0.2',
      minRequiredVersion: '1.0.0',
      apkUrl: 'https://github.com/jahmed9832/Mistri_Q/releases/latest/download/Mistri_Q.apk',
      releaseNotes: 'ফিল্টার, বাজেট ও উন্মুক্ত কাজের পোস্ট ফর্ম কিবোর্ড অপটিমাইজেশন এবং সার্চ হিস্ট্রি পারসিস্টেন্স ফিক্স।',
      forceUpdate: false,
    });
  }
});

// Always-Latest APK Direct Download Redirect Route
app.get('/api/download-apk', async (req, res) => {
  try {
    const config = await SystemConfig.findOne({ key: 'main_config' }).lean();
    const downloadUrl = config?.apkDownloadUrl || 'https://github.com/jahmed9832/Mistri_Q/releases/latest/download/Mistri_Q.apk';
    return res.redirect(downloadUrl);
  } catch (err) {
    return res.redirect('https://github.com/jahmed9832/Mistri_Q/releases/latest/download/Mistri_Q.apk');
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'Mistri_Q Backend API',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Mistri_Q Server Error]', err);
  res.status(err.status || 500).json({
    error: true,
    message: err.message || 'An unexpected internal error occurred.',
  });
});

async function startServer() {
  try {
    await connectDB();
    await seedDatabase();

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`\n======================================================`);
      console.log(`🚀 Mistri_Q API Server is running on http://0.0.0.0:${PORT}`);
      console.log(`📡 Local LAN: http://192.168.0.198:${PORT}`);
      console.log(`📡 Health Check: http://localhost:${PORT}/api/health`);
      console.log(`======================================================\n`);
    });
  } catch (error) {
    console.error('Fatal server startup error:', error);
    process.exit(1);
  }
}

// Only listen directly when not running in Vercel serverless function
if (!process.env.VERCEL) {
  startServer();
}

export default app;
