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
    mistri: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MistriProfile',
      required: true,
    },
    mistriName: {
      type: String,
      required: true,
    },
    mistriPhone: {
      type: String,
      required: true,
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
    status: {
      type: String,
      enum: ['contacted', 'confirmed', 'in_progress', 'completed', 'cancelled'],
      default: 'contacted',
    },
    actionTaken: {
      type: String,
      default: 'Direct Call / Contact Revealed',
    },
  },
  { timestamps: true }
);

export const Hire = mongoose.model('Hire', hireSchema);
