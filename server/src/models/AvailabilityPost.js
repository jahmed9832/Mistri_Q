import mongoose from 'mongoose';

const availabilityPostSchema = new mongoose.Schema(
  {
    mistri: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MistriProfile',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    mistriName: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    area: {
      type: String,
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    shift: {
      type: String,
      default: 'Full Day (8 AM - 5 PM)',
    },
    note: {
      type: String,
      default: 'কাজের জন্য প্রস্তুত আছি।',
    },
    dailyRate: {
      type: Number,
      default: 800,
    },
    rating: {
      type: Number,
      default: 5.0,
    },
    reviewsCount: {
      type: Number,
      default: 0,
    },
    isSordar: {
      type: Boolean,
      default: false,
    },
    teamSize: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['active', 'booked', 'cancelled'],
      default: 'active',
    },
  },
  { timestamps: true }
);

// Index for fast search and rating sorting
availabilityPostSchema.index({ status: 1, rating: -1, date: 1 });

export const AvailabilityPost = mongoose.model('AvailabilityPost', availabilityPostSchema);
