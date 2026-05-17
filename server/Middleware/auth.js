import jwt  from 'jsonwebtoken'
import User from '../models/User.js'

// ── protect ───────────────────────────────────────────────────────────────────
// Verifies JWT and attaches req.user to every protected route.
// Usage:  router.get('/me', protect, getMe)
export const protect = async (req, res, next) => {
  const auth = req.headers.authorization

  if (!auth?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorised — no token provided.' })
  }

  const token = auth.split(' ')[1]

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Attach user (without password) to request
    req.user = await User.findById(decoded.id).select('-password')

    if (!req.user) {
      return res.status(401).json({ message: 'User belonging to this token no longer exists.' })
    }

    if (!req.user.isActive) {
      return res.status(403).json({ message: 'This account has been deactivated.' })
    }

    next()
  } catch (err) {
    const msg = err.name === 'TokenExpiredError'
      ? 'Session expired — please log in again.'
      : 'Invalid token — please log in again.'
    return res.status(401).json({ message: msg })
  }
}

// ── authorise(...roles) ───────────────────────────────────────────────────────
// Role-based guard — must come AFTER protect.
// Usage:  router.delete('/user/:id', protect, authorise('admin'), deleteUser)
export const authorise = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      message: `Access denied. Required role: ${roles.join(' or ')}. Your role: ${req.user.role}.`,
    })
  }
  next()
}
