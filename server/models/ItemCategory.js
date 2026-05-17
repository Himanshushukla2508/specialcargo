
// ─── models/ItemCategory.js ───────────────────────────────────────────────────
import mongoose from 'mongoose'

const ItemCategorySchema = new mongoose.Schema(
  {
    key: {
      type:      String,
      required:  true,
      unique:    true,
      lowercase: true,
      trim:      true,
      // matches the category enum used in Booking & Flight models
    },
    label: {
      type:     String,
      required: true,
      trim:     true,
    },
    icon: {
      type:    String,
      default: '📦',
    },
    description: {
      type:    String,
      trim:    true,
      default: '',
    },
    // Pricing rule
    basePrice: {
      type:    Number,
      required: true,
      min:     0,
    },
    pricePerKg: {
      type:    Number,
      required: true,
      min:     0,
    },
    slotFee: {
      type:    Number,
      default: 150,   // fixed handling fee per booking
    },
    // Dimension limits (cm)
    maxLength:  { type: Number, default: 150 },
    maxBreadth: { type: Number, default: 100 },
    maxHeight:  { type: Number, default: 100 },
    maxWeight:  { type: Number, default: 50  },

    requiresApproval: { type: Boolean, default: false },
    isActive:         { type: Boolean, default: true  },

    // Human-readable notes shown to passengers
    notes: { type: String, default: '' },
  },
  { timestamps: true }
)

export const ItemCategory = mongoose.model('ItemCategory', ItemCategorySchema)
