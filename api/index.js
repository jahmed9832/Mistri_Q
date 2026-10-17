import app from '../server/src/index.js';
import { connectDB } from '../server/src/db.js';

export default async function handler(req, res) {
  try {
    await connectDB();
  } catch (err) {
    console.error('[Vercel Serverless DB Connection Error]', err.message);
  }
  return app(req, res);
}

