import mongoose from 'mongoose'

const DimensionsSchema = new mongoose.Schema({
  length:  { type: Number, required: true, min: 1 },
  breadth: { type: Number, required: true, min: 1 },
  height:  { type: Number, required: true, min: 1 },
}, { _id: false })

const BookingSchema = new mongoose.Schema(
  {
    userId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'User is required'],
    },
    flightId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Flight',
      required: [true, 'Flight is required'],
    },
    category: {
      type:     String,
      required: [true, 'Item category is required'],
      enum:     ['sports','instrument','animal','oversized','medical','artwork','cycle','hazardous'],
    },
    weight: {
      type:     Number,
      required: [true, 'Weight is required'],
      min:      [0.1,  'Weight must be at least 0.1 kg'],
      max:      [150,  'Weight cannot exceed 150 kg'],
    },
    dimensions: {
      type:     DimensionsSchema,
      required: true,
    },
    description: {
      type:      String,
      required:  [true, 'Item description is required'],
      trim:      true,
      maxlength: [300, 'Description cannot exceed 300 characters'],
    },
    notes: {
      type:      String,
      trim:      true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default:   '',
    },
    price: {
      type:     Number,
      required: [true, 'Price is required'],
      min:      0,
    },
    status: {
      type:    String,
      enum:    ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    staffNote: {
      type:    String,
      trim:    true,
      default: '',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
    },
    reviewedAt: {
      type: Date,
    },
  },
  { timestamps: true }
)

// ── Index for fast passenger lookups ──────────────────────────────────────────
BookingSchema.index({ userId: 1, createdAt: -1 })
BookingSchema.index({ status: 1 })
BookingSchema.index({ flightId: 1 })

export default mongoose.model('Booking', BookingSchema)