/**
 * Seed script — creates demo flights + item categories + policies.
 * Run once:  node utils/seedFlights.js
 */

import mongoose      from 'mongoose'
import dotenv        from 'dotenv'
import Flight        from '../models/Flight.js'
import { ItemCategory } from '../models/ItemCategory.js'
import { Policy }    from '../models/Policy.js'

dotenv.config({ path: '../.env' })

// ── Default slots for every flight ───────────────────────────────────────────
const DEFAULT_SLOTS = [
  { category: 'sports',     total: 10 },
  { category: 'instrument', total: 6  },
  { category: 'animal',     total: 4  },
  { category: 'oversized',  total: 8  },
  { category: 'medical',    total: 5  },
  { category: 'artwork',    total: 3  },
  { category: 'cycle',      total: 5  },
  { category: 'hazardous',  total: 2  },
]

const daysFromNow = (n) => new Date(Date.now() + n * 86400000)

const FLIGHTS = [
  { code: 'AI 101', from: 'DEL', to: 'BOM', date: daysFromNow(2),  slots: DEFAULT_SLOTS },
  { code: 'AI 202', from: 'BLR', to: 'DEL', date: daysFromNow(3),  slots: DEFAULT_SLOTS },
  { code: 'AI 305', from: 'BOM', to: 'BLR', date: daysFromNow(4),  slots: DEFAULT_SLOTS },
  { code: 'AI 410', from: 'HYD', to: 'CCU', date: daysFromNow(5),  slots: DEFAULT_SLOTS },
  { code: 'AI 550', from: 'DEL', to: 'BLR', date: daysFromNow(6),  slots: DEFAULT_SLOTS },
  { code: 'AI 620', from: 'CCU', to: 'BOM', date: daysFromNow(8),  slots: DEFAULT_SLOTS },
  { code: 'AI 715', from: 'BLR', to: 'HYD', date: daysFromNow(10), slots: DEFAULT_SLOTS },
]

const CATEGORIES = [
  { key: 'sports',     label: 'Sports kit',        icon: '⚽', description: 'Bats, rackets, gear bags',      basePrice: 800,  pricePerKg: 80,  slotFee: 150, maxWeight: 32,  notes: 'Max 32 kg' },
  { key: 'instrument', label: 'Instrument',         icon: '🎸', description: 'Guitars, violins, flutes',      basePrice: 1200, pricePerKg: 100, slotFee: 150, maxWeight: 20,  notes: 'Hard case required' },
  { key: 'animal',     label: 'Live animal',        icon: '🐾', description: 'Pets on select routes',         basePrice: 2500, pricePerKg: 150, slotFee: 150, maxWeight: 30,  notes: 'Vet certificate needed', requiresApproval: true },
  { key: 'oversized',  label: 'Oversized baggage',  icon: '📦', description: 'Items over standard size',      basePrice: 600,  pricePerKg: 60,  slotFee: 150, maxWeight: 50,  notes: 'Max 150 cm any side' },
  { key: 'medical',    label: 'Medical equipment',  icon: '🩺', description: 'Wheelchairs, CPAP devices',     basePrice: 0,    pricePerKg: 0,   slotFee: 0,   maxWeight: 50,  notes: 'Free of charge' },
  { key: 'artwork',    label: 'Fragile artwork',     icon: '🖼️', description: 'Canvas, sculptures',            basePrice: 1500, pricePerKg: 120, slotFee: 150, maxWeight: 20,  notes: 'Fragile handling', requiresApproval: true },
  { key: 'cycle',      label: 'Cycle / board',       icon: '🚲', description: 'Bikes, surfboards, skis',       basePrice: 900,  pricePerKg: 70,  slotFee: 150, maxWeight: 25,  notes: 'Must be deflated/disassembled' },
  { key: 'hazardous',  label: 'Hazardous goods',    icon: '⚗️', description: 'Compressed gases, chemicals',   basePrice: 3000, pricePerKg: 200, slotFee: 150, maxWeight: 15,  notes: 'IATA certification required', requiresApproval: true },
]

const POLICIES = [
  // Live animals blocked on HYD↔CCU route
  {
    category: 'animal',
    blockedRoutes: [
      { from: 'HYD', to: 'CCU' },
      { from: 'CCU', to: 'HYD' },
    ],
    maxSlotsPerFlight: 4,
    note: 'Live animals not permitted on HYD-CCU route.',
  },
  // Hazardous allowed only on select routes
  {
    category: 'hazardous',
    allowedRoutes: [
      { from: 'DEL', to: 'BOM' },
      { from: 'BOM', to: 'DEL' },
      { from: 'BLR', to: 'DEL' },
      { from: 'DEL', to: 'BLR' },
    ],
    maxSlotsPerFlight: 2,
    note: 'Hazardous goods permitted only on DEL-BOM and BLR-DEL routes.',
  },
]

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB\n')

    // ── Flights ───────────────────────────────────────────────────────────
    for (const f of FLIGHTS) {
      const exists = await Flight.findOne({ code: f.code })
      if (exists) { console.log(`⚠  Skipped flight (exists): ${f.code}`); continue }
      await Flight.create(f)
      console.log(`✓  Flight created: ${f.code} (${f.from} → ${f.to})`)
    }

    // ── Item categories ───────────────────────────────────────────────────
    console.log('')
    for (const c of CATEGORIES) {
      const exists = await ItemCategory.findOne({ key: c.key })
      if (exists) { console.log(`⚠  Skipped category (exists): ${c.key}`); continue }
      await ItemCategory.create(c)
      console.log(`✓  Category created: ${c.label}`)
    }

    // ── Policies ──────────────────────────────────────────────────────────
    console.log('')
    for (const p of POLICIES) {
      const exists = await Policy.findOne({ category: p.category })
      if (exists) { console.log(`⚠  Skipped policy (exists): ${p.category}`); continue }
      await Policy.create(p)
      console.log(`✓  Policy created: ${p.category}`)
    }

    console.log('\n✅ Seed complete.')
    process.exit(0)
  } catch (err) {
    console.error('Seed error:', err)
    process.exit(1)
  }
}

seed()