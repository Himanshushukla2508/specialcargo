// ─── models/Policy.js ─────────────────────────────────────────────────────────
// Route-level eligibility rules (e.g. live animals only on specific routes)
import mongoose from "mongoose";
const PolicySchema = new mongoose.Schema(
  {
    category: {
      type:     String,
      required: true,
      enum:     ['sports','instrument','animal','oversized','medical','artwork','cycle','hazardous'],
    },
    // If allowedRoutes is empty → category allowed on ALL routes
    allowedRoutes: [
      {
        from: { type: String, uppercase: true, trim: true },
        to:   { type: String, uppercase: true, trim: true },
      }
    ],
    // If blockedRoutes has entries → category blocked on those routes
    blockedRoutes: [
      {
        from: { type: String, uppercase: true, trim: true },
        to:   { type: String, uppercase: true, trim: true },
      }
    ],
    maxSlotsPerFlight: { type: Number, default: 10 },
    isActive:          { type: Boolean, default: true },
    note:              { type: String,  default: ''   },
  },
  { timestamps: true }
)

// ── Helper: check if a route is eligible for a category ──────────────────────
PolicySchema.methods.isEligible = function (from, to) {
  const route = { from: from?.toUpperCase(), to: to?.toUpperCase() }

  // Check blocked routes first
  const blocked = this.blockedRoutes.some(
    r => r.from === route.from && r.to === route.to
  )
  if (blocked) return false

  // If allowedRoutes is defined, route must be in list
  if (this.allowedRoutes.length > 0) {
    return this.allowedRoutes.some(
      r => r.from === route.from && r.to === route.to
    )
  }

  return true  // no restrictions
}

export const Policy = mongoose.model('Policy', PolicySchema)