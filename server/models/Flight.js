import mongoose from 'mongoose'

// Slot tracker per item category
const SlotSchema = new mongoose.Schema({
  category: {
    type: String,
    enum: ['sports','instrument','animal','oversized','medical','artwork','cycle','hazardous'],
    required: true,
  },
  total:  { type: Number, required: true, min: 0 },
  booked: { type: Number, default: 0,     min: 0 },
}, { _id: false })

const FlightSchema = new mongoose.Schema(
  {
    code: {
      type:     String,
      required: [true, 'Flight code is required'],
      trim:     true,
      uppercase: true,
    },
    from: {
      type:     String,
      required: [true, 'Origin is required'],
      trim:     true,
      uppercase: true,
      minlength: 3,
      maxlength: 3,
    },
    to: {
      type:     String,
      required: [true, 'Destination is required'],
      trim:     true,
      uppercase: true,
      minlength: 3,
      maxlength: 3,
    },
    date: {
      type:     Date,
      required: [true, 'Flight date is required'],
    },
    slots:    [SlotSchema],   // per-category slot counters
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
)

// ── Virtual: total slots left across all categories ───────────────────────────
FlightSchema.virtual('slotsLeft').get(function () {
  return this.slots.reduce((sum, s) => sum + (s.total - s.booked), 0)
})

// ── Method: get available slot count for a specific category ──────────────────
FlightSchema.methods.availableFor = function (category) {
  const slot = this.slots.find(s => s.category === category)
  if (!slot) return 0
  return slot.total - slot.booked
}

// ── Method: increment booked count for a category ────────────────────────────
FlightSchema.methods.bookSlot = async function (category) {
  const slot = this.slots.find(s => s.category === category)
  if (!slot || slot.booked >= slot.total) {
    throw new Error(`No available slots for category: ${category}`)
  }
  slot.booked += 1
  return this.save()
}

// ── Method: release a slot (on booking rejection/cancellation) ────────────────
FlightSchema.methods.releaseSlot = async function (category) {
  const slot = this.slots.find(s => s.category === category)
  if (slot && slot.booked > 0) {
    slot.booked -= 1
    return this.save()
  }
}

export default mongoose.model('Flight', FlightSchema)