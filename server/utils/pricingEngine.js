import { ItemCategory } from '../models/ItemCategory.js'
import { Policy }       from '../models/Policy.js'

// ─────────────────────────────────────────────────────────────────────────────
// calculatePrice
// Returns { base, weightCharge, slotFee, total } for a given category + weight.
// Throws if category is unknown or inactive.
// ─────────────────────────────────────────────────────────────────────────────
export const calculatePrice = async (category, weight) => {
  const cat = await ItemCategory.findOne({ key: category, isActive: true })
  if (!cat) throw new Error(`Category "${category}" is unavailable or inactive.`)

  const base         = cat.basePrice
  const weightCharge = parseFloat((weight * cat.pricePerKg).toFixed(2))
  const slotFee      = cat.slotFee
  const total        = base + weightCharge + slotFee

  return { base, weightCharge, slotFee, total }
}

// ─────────────────────────────────────────────────────────────────────────────
// checkEligibility
// Returns { eligible: bool, reason: string }
// Checks:
//   1. Category is active
//   2. Weight within limit
//   3. Dimensions within limit
//   4. Route policy allows the category
// ─────────────────────────────────────────────────────────────────────────────
export const checkEligibility = async (category, weight, dimensions, from, to) => {
  // 1. Category active
  const cat = await ItemCategory.findOne({ key: category })
  if (!cat || !cat.isActive) {
    return { eligible: false, reason: `Category "${category}" is not currently accepted.` }
  }

  // 2. Weight limit
  if (weight > cat.maxWeight) {
    return {
      eligible: false,
      reason:   `Weight ${weight} kg exceeds the maximum ${cat.maxWeight} kg allowed for ${cat.label}.`,
    }
  }

  // 3. Dimension limits
  const { length, breadth, height } = dimensions ?? {}
  if (length  > cat.maxLength)  return { eligible: false, reason: `Length ${length} cm exceeds max ${cat.maxLength} cm for ${cat.label}.`  }
  if (breadth > cat.maxBreadth) return { eligible: false, reason: `Breadth ${breadth} cm exceeds max ${cat.maxBreadth} cm for ${cat.label}.` }
  if (height  > cat.maxHeight)  return { eligible: false, reason: `Height ${height} cm exceeds max ${cat.maxHeight} cm for ${cat.label}.`   }

  // 4. Route policy
  const policy = await Policy.findOne({ category, isActive: true })
  if (policy) {
    const ok = policy.isEligible(from, to)
    if (!ok) {
      return {
        eligible: false,
        reason:   policy.note || `Category "${category}" is not permitted on the ${from}–${to} route.`,
      }
    }
  }

  return { eligible: true, reason: '' }
}