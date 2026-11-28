import mongoose from 'mongoose';

const SystemConfigSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'main_config' },
    apiUrl: { type: String, default: 'https://mistriq.vercel.app' },
    helpline: { type: String, default: '01406791944' },
    websiteUrl: { type: String, default: 'https://mistriq.vercel.app' },
    announcement: { type: String, default: '' },
    latestAppVersion: { type: String, default: '1.0.0' },
    minRequiredVersion: { type: String, default: '1.0.0' },
    apkDownloadUrl: { type: String, default: 'https://github.com/jahmed9832/Mistri_Q/releases/latest/download/Mistri_Q.apk' },
    appReleaseNotes: { type: String, default: '১০০% ফ্রি সেবা, উন্নত কারিগর ফিড, জিপিএস ট্র্যাকিং ও সরাসরি বুকিং সুবিধা।' },
    forceUpdate: { type: Boolean, default: true },
    updatedBy: { type: String, default: 'Super Admin' },
  },
  { timestamps: true }
);

export const SystemConfig = mongoose.model('SystemConfig', SystemConfigSchema);
