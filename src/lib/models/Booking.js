import mongoose from 'mongoose';

export const PROPERTY_TYPES = ['1 RK', '1 BHK', '2 BHK', '3 BHK', '4 BHK', 'Office', 'Other'];
export const SERVICE_OPTIONS = [
  'Packing',
  'Loading',
  'Transportation',
  'Unloading',
  'Unpacking',
];
export const BOOKING_STATUSES = ['pending', 'contacted', 'quoted', 'confirmed', 'cancelled'];

const bookingSchema = new mongoose.Schema({
  bookingId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120,
  },
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    default: '',
  },
  pickupLocation: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
  },
  dropLocation: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
  },
  propertyType: {
    type: String,
    required: true,
    enum: PROPERTY_TYPES,
  },
  movingDate: {
    type: Date,
    required: true,
  },
  services: {
    type: [String],
    required: true,
    enum: SERVICE_OPTIONS,
    validate: {
      validator: (arr) => Array.isArray(arr) && arr.length > 0,
      message: 'At least one service must be selected.',
    },
  },
  message: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: '',
  },
  status: {
    type: String,
    enum: BOOKING_STATUSES,
    default: 'pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);

export default Booking;
