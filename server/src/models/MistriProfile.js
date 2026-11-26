import mongoose from 'mongoose';

const mistriProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    agent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Raj Mistri',
        'Kath Mistri',
        'Pipe Mistri',
        'Electric Mistri',
        'Car Mechanic',
        'AC Mistri',
        'Painter Mistri',
        'Day Labour',
        'Tiles & Marble Mistri',
        'Welder / Iron Mistri',
        'Other'
      ],
    },
    skills: {
      type: [String],
      default: [],
    },
    dailyRate: {
      type: Number,
      required: true,
      min: 0,
    },
    hourlyRate: {
      type: Number,
      default: 0,
      min: 0,
    },
    experienceYears: {
      type: Number,
      default: 1,
      min: 0,
    },
    location: {
      city: { type: String, default: 'Dhaka' },
      area: { type: String, required: true },
      address: { type: String, default: '' },
      coordinates: {
        lat: { type: Number, default: 23.8103 },
        lng: { type: Number, default: 90.4125 },
      },
    },
    availability: {
      days: {
        type: [String],
        default: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      },
      shifts: {
        type: [String],
        default: ['Full Day (8 AM - 5 PM)', 'Morning (8 AM - 1 PM)', 'Afternoon (1 PM - 6 PM)'],
      },
    },
    bio: {
      type: String,
      default: 'Experienced mistri committed to high quality work.',
    },
    bookedDates: [
      {
        date: { type: String, required: true },
        hire: { type: mongoose.Schema.Types.ObjectId, ref: 'Hire' },
        status: { type: String, default: 'booked' },
      },
    ],
    rating: {
      type: Number,
      default: 4.8,
      min: 1,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 12,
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
    totalHires: {
      type: Number,
      default: 0,
    },
    avatar: {
      type: String,
      default: '',
    },
    isSordar: {
      type: Boolean,
      default: false,
    },
    teamSize: {
      type: Number,
      default: 0,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

mistriProfileSchema.index({ isAvailable: 1, category: 1, 'location.area': 1, rating: -1 });
mistriProfileSchema.index({ category: 1, rating: -1 });
mistriProfileSchema.index({ 'location.area': 1, isAvailable: 1 });
mistriProfileSchema.index({ dailyRate: 1 });
mistriProfileSchema.index({ user: 1 });
mistriProfileSchema.index({ phone: 1 });
mistriProfileSchema.index({ isSordar: 1, isAvailable: 1 });

export const MistriProfile = mongoose.model('MistriProfile', mistriProfileSchema);
