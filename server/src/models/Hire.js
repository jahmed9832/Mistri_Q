import mongoose from 'mongoose';

const hireSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    customerName: {
      type: String,
      required: true,
    },
    customerPhone: {
      type: String,
      required: true,
    },
    customerEmail: {
      type: String,
      default: '',
    },
    customerPushToken: {
      type: String,
      default: '',
    },
    mistri: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MistriProfile',
      required: false,
    },
    mistriName: {
      type: String,
      default: 'খোলা কাজের রিকোয়েস্ট (Waiting List)',
    },
    mistriPhone: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      required: true,
    },
    scheduledDate: {
      type: String,
      required: true,
    },
    scheduledShift: {
      type: String,
      default: 'Full Day (8 AM - 5 PM)',
    },
    agreedRate: {
      type: Number,
      required: true,
    },
    rateType: {
      type: String,
      enum: ['daily', 'hourly', 'negotiable'],
      default: 'daily',
    },
    location: {
      type: String,
      required: true,
    },
    workDescription: {
      type: String,
      default: 'Service request booked via Mistri_Q',
    },
    isUrgent: {
      type: Boolean,
      default: false,
    },
    isTeamRequest: {
      type: Boolean,
      default: false,
    },
    requestedTeamSize: {
      type: Number,
      default: 1,
    },
    durationDays: {
      type: Number,
      default: 1,
      min: 1,
    },
    endDate: {
      type: String,
    },
    selectedDates: {
      type: [String],
      default: [],
    },
    confirmedWorkersCount: {
      type: Number,
      default: 0,
    },
    assignedMistris: [
      {
        mistri: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'MistriProfile',
        },
        name: { type: String, default: '' },
        phone: { type: String, default: '' },
        assignedAt: { type: Date, default: Date.now },
      },
    ],
    status: {
      type: String,
      enum: ['waiting', 'confirmed', 'rejected', 'in_progress', 'completed', 'cancelled', 'contacted', 'not_approved', 'expired'],
      default: 'waiting',
    },
    actionTaken: {
      type: String,
      default: 'Waiting for Admin Confirmation',
    },
    adminNotes: {
      type: String,
      default: '',
    },
    completionRating: {
      type: Number,
      min: 1,
      max: 5,
    },
    completionReview: {
      type: String,
      default: '',
    },
    completedAt: {
      type: Date,
    },
    applicants: [
      {
        mistri: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'MistriProfile',
        },
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        name: { type: String, required: true },
        phone: { type: String, required: true },
        note: { type: String, default: '' },
        appliedAt: { type: Date, default: Date.now },
      },
    ],
    hiddenByUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  { timestamps: true }
);

hireSchema.index({ customer: 1, status: 1, createdAt: -1 });
hireSchema.index({ mistri: 1, status: 1, createdAt: -1 });
hireSchema.index({ 'assignedMistris.mistri': 1, status: 1 });
hireSchema.index({ 'applicants.user': 1 });
hireSchema.index({ 'applicants.mistri': 1 });
hireSchema.index({ status: 1, isTeamRequest: 1, scheduledDate: 1 });
hireSchema.index({ status: 1, scheduledDate: 1 });
hireSchema.index({ location: 1, status: 1 });
hireSchema.index({ createdAt: -1 });

export const Hire = mongoose.model('Hire', hireSchema);
