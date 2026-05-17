/**
 * Seed script — creates demo accounts for all 3 roles.
 * Run once:  node utils/seedUsers.js
 *
 * Existing users with the same email are skipped (no duplicates).
 */

import mongoose  from 'mongoose'
import dotenv    from 'dotenv'
import User      from '../models/User.js'

dotenv.config({ path: '../.env' })

const DEMO_USERS = [
  {
    name:     'Demo Passenger',
    email:    'passenger@demo.com',
    password: 'demo1234',
    role:     'passenger',
  },
  {
    name:     'Demo Staff',
    email:    'staff@demo.com',
    password: 'demo1234',
    role:     'staff',
  },
  {
    name:     'Demo Admin',
    email:    'admin@demo.com',
    password: 'demo1234',
    role:     'admin',
  },
]

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB')

    for (const u of DEMO_USERS) {
      const exists = await User.findOne({ email: u.email })
      if (exists) {
        console.log(`⚠  Skipped (already exists): ${u.email}`)
        continue
      }
      await User.create(u)   // pre-save hook hashes password automatically
      console.log(`✓  Created [${u.role}]: ${u.email}`)
    }

    console.log('\nSeed complete.')
    process.exit(0)
  } catch (err) {
    console.error('Seed error:', err)
    process.exit(1)
  }
}

seed()