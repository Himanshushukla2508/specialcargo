import jwt  from 'jsonwebtoken'
import User from '../models/User.js'

// ── Helper: sign JWT ──────────────────────────────────────────────────────────
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  })

// ── Helper: build & send token response ──────────────────────────────────────
const sendToken = (user, statusCode, res) => {
  const token = signToken(user._id)
  res.status(statusCode).json({
    success: true,
    token,
    user: user.toPublic(),
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// @route   POST /api/auth/register
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body

    // Basic presence check (Mongoose schema handles deeper validation)
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' })
    }

    // Prevent duplicate accounts
    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' })
    }

    // Only allow 'passenger' self-registration.
    // staff/admin must be created by an existing admin (see admin routes).
    const safeRole = role === 'passenger' ? 'passenger' : 'passenger'

    const user = await User.create({ name, email, password, role: safeRole })

    sendToken(user, 201, res)
  } catch (err) {
    // Mongoose validation errors → readable message
    if (err.name === 'ValidationError') {
      const msg = Object.values(err.errors).map((e) => e.message).join('. ')
      return res.status(400).json({ message: msg })
    }
    console.error('Register error:', err)
    res.status(500).json({ message: 'Server error during registration.' })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @route   POST /api/auth/login
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
export const login = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' })
    }

    // Explicitly select password (it's select:false on the schema)
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password')

    if (!user) {
      // Generic message — don't reveal whether email exists
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'This account has been deactivated. Contact support.' })
    }

    const match = await user.matchPassword(password)
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    // Update last login timestamp
    user.lastLogin = new Date()
    await user.save({ validateBeforeSave: false })

    sendToken(user, 200, res)
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ message: 'Server error during login.' })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/auth/me
// @access  Private (protect middleware required)
// ─────────────────────────────────────────────────────────────────────────────
export const getMe = async (req, res) => {
  try {
    // req.user is already attached by protect middleware
    res.status(200).json({ success: true, user: req.user.toPublic() })
  } catch (err) {
    console.error('GetMe error:', err)
    res.status(500).json({ message: 'Server error.' })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @route   PUT /api/auth/update-password
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
export const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Both current and new password are required.' })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' })
    }

    const user = await User.findById(req.user._id).select('+password')
    const match = await user.matchPassword(currentPassword)

    if (!match) {
      return res.status(401).json({ message: 'Current password is incorrect.' })
    }

    user.password = newPassword   // pre-save hook re-hashes automatically
    await user.save()

    sendToken(user, 200, res)
  } catch (err) {
    console.error('UpdatePassword error:', err)
    res.status(500).json({ message: 'Server error.' })
  }
}