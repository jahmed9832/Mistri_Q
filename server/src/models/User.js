import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      sparse: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
    },
    role: {
      type: String,
      enum: ['customer', 'mistri', 'agent', 'admin'],
      default: 'customer',
    },
    isBlocked: {
      type: Boolean,
      default: false,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    nidNumber: {
      type: String,
      default: '',
      trim: true,
    },
    nidFrontImage: {
      type: String,
      default: '',
    },
    nidBackImage: {
      type: String,
      default: '',
    },
    nidSubmittedAt: {
      type: Date,
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    agentDetails: {
      teamSize: { type: Number, default: 0 },
      coverageArea: { type: String, default: '' },
      tradeSpecialty: { type: String, default: '' },
    },
    avatar: {
      type: String,
      default: '',
    },
    resetPasswordOtp: {
      type: String,
      default: null,
    },
    resetPasswordExpires: {
      type: Date,
      default: null,
    },
    firebaseSessionInfo: {
      type: String,
      default: null,
    },
    resetPasswordVerified: {
      type: Boolean,
      default: false,
    },
    pushToken: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

userSchema.index({ role: 1 });
userSchema.index({ createdAt: -1 });

export const User = mongoose.model('User', userSchema);
