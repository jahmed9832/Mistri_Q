import mongoose from 'mongoose';

const SystemConfigSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'main_config' },
    apiUrl: { type: String, default: 'https://mistriq.vercel.app' },
    helpline: { type: String, default: '01406791944' },
    websiteUrl: { type: String, default: 'https://mistriq.vercel.app' },
    announcement: { type: String, default: '' },
    updatedBy: { type: String, default: 'Super Admin' },
  },
  { timestamps: true }
);

export const SystemConfig = mongoose.model('SystemConfig', SystemConfigSchema);
