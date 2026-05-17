import Booking           from '../models/Booking.js'
import { ItemCategory }  from '../models/ItemCategory.js'
import { Policy }        from '../models/Policy.js'
import User              from '../models/User.js'

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/admin/stats
// @access  Admin
// ─────────────────────────────────────────────────────────────────────────────
export const getStats = async (req, res) => {
  try {
    // 1. Overall counts
    const [total, approved, pending, rejected] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'approved' }),
      Booking.countDocuments({ status: 'pending'  }),
      Booking.countDocuments({ status: 'rejected' }),
    ])

    // 2. Total revenue (approved + pending bookings only)
    const revenueAgg = await Booking.aggregate([
      { $match: { status: { $ne: 'rejected' } } },
      { $group: { _id: null, total: { $sum: '$price' } } },
    ])
    const totalRevenue = revenueAgg[0]?.total ?? 0

    // 3. Avg price
    const avgAgg = await Booking.aggregate([
      { $group: { _id: null, avg: { $avg: '$price' } } },
    ])
    const avgPrice = Math.round(avgAgg[0]?.avg ?? 0)

    // 4. Breakdown by category
    const byCategoryRaw = await Booking.aggregate([
      {
        $group: {
          _id:     '$category',
          count:   { $sum: 1 },
          revenue: { $sum: { $cond: [{ $ne: ['$status','rejected'] }, '$price', 0] } },
        },
      },
      { $sort: { count: -1 } },
    ])
    const byCategory = byCategoryRaw.map(c => ({
      category: c._id,
      count:    c.count,
      revenue:  c.revenue,
    }))

    // 5. Status breakdown for pie chart
    const byStatus = [
      { name: 'Approved', value: approved },
      { name: 'Pending',  value: pending  },
      { name: 'Rejected', value: rejected },
    ]

    // 6. Recent 5 bookings
    const recentBookings = await Booking.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('flightId', 'code from to date')
      .populate('userId',   'name email')

    res.status(200).json({
      totalBookings: total,
      totalRevenue,
      avgPrice,
      approvalRate:  total ? Math.round((approved / total) * 100) : 0,
      byCategory,
      byStatus,
      recentBookings,
    })
  } catch (err) {
    console.error('getStats error:', err)
    res.status(500).json({ message: 'Failed to fetch stats.' })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/admin/categories
// @access  Admin
// ─────────────────────────────────────────────────────────────────────────────
export const getCategories = async (req, res) => {
  try {
    const cats = await ItemCategory.find().sort({ key: 1 })
    res.status(200).json(cats)
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch categories.' })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @route   PUT /api/admin/categories/:id
// @access  Admin
// ─────────────────────────────────────────────────────────────────────────────
export const updateCategory = async (req, res) => {
  try {
    const allowed = ['basePrice','pricePerKg','slotFee','maxWeight',
                     'maxLength','maxBreadth','maxHeight','isActive','notes']
    const updates = {}
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k] })

    const cat = await ItemCategory.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    )
    if (!cat) return res.status(404).json({ message: 'Category not found.' })
    res.status(200).json(cat)
  } catch (err) {
    console.error('updateCategory error:', err)
    res.status(500).json({ message: 'Failed to update category.' })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/admin/policies
// @access  Admin
// ─────────────────────────────────────────────────────────────────────────────
export const getPolicies = async (req, res) => {
  try {
    const policies = await Policy.find().sort({ category: 1 })
    res.status(200).json(policies)
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch policies.' })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @route   PUT /api/admin/policies/:id
// @access  Admin
// ─────────────────────────────────────────────────────────────────────────────
export const updatePolicy = async (req, res) => {
  try {
    const allowed = ['allowedRoutes','blockedRoutes','maxSlotsPerFlight','isActive','note']
    const updates = {}
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k] })

    const policy = await Policy.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    )
    if (!policy) return res.status(404).json({ message: 'Policy not found.' })
    res.status(200).json(policy)
  } catch (err) {
    console.error('updatePolicy error:', err)
    res.status(500).json({ message: 'Failed to update policy.' })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/admin/users
// @access  Admin
// ─────────────────────────────────────────────────────────────────────────────
export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 })
    res.status(200).json(users)
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users.' })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @route   PATCH /api/admin/users/:id/toggle
// @access  Admin — activate / deactivate a user account
// ─────────────────────────────────────────────────────────────────────────────
export const toggleUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'User not found.' })
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot deactivate your own account.' })
    }
    user.isActive = !user.isActive
    await user.save({ validateBeforeSave: false })
    res.status(200).json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}.`, user: user.toPublic() })
  } catch (err) {
    console.error('toggleUser error:', err)
    res.status(500).json({ message: 'Failed to toggle user.' })
  }
}