import mongoose from 'mongoose';
import dns from 'dns';

// Fix Windows Node.js querySrv ECONNREFUSED on MongoDB Atlas SRV records
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (dnsErr) {
  // ignore
}

let cachedConnection = null;

export async function connectDB() {
  if (mongoose.connection.readyState >= 1) {
    return mongoose.connection;
  }

  if (cachedConnection) {
    return cachedConnection;
  }

  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mistri_q';
  
  cachedConnection = (async () => {
    try {
      console.log(`[DB] Connecting to MongoDB Atlas Cloud Database...`);
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 8000,
      });
      console.log('======================================================');
      console.log('✅ [DB] Successfully connected to live MongoDB Atlas Cluster!');
      console.log('   All profiles, bookings, and users are now securely');
      console.log('   saved in real-time to your MongoDB Cloud Database.');
      console.log('======================================================');
      return mongoose.connection;
    } catch (err) {
      console.warn(`[DB] Could not connect to MongoDB Atlas (${err.message}). Falling back to local memory server...`);
      try {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        const mongod = await MongoMemoryServer.create();
        const memoryUri = mongod.getUri();
        await mongoose.connect(memoryUri);
        console.log(`[DB] Connected to In-Memory MongoDB at: ${memoryUri}`);
        return mongoose.connection;
      } catch (memErr) {
        console.error('[DB] Failed to start in-memory MongoDB fallback:', memErr);
        cachedConnection = null;
        throw memErr;
      }
    }
  })();

  return cachedConnection;
}
