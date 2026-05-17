import Booking      from '../models/Booking.js'
import Flight       from '../models/Flight.js'
import User         from '../models/User.js'
import { calculatePrice, checkEligibility } from '../utils/pricingEngine.js'
import {
  sendBookingConfirmation,
  sendBookingApproved,
  sendBookingRejected,
} from '../utils/emailService.js'

// ─────────────────────────────────────────────────────────────────────────────
// @route   POST /api/bookings
// @access  Passenger
// ─────────────────────────────────────────────────────────────────────────────
export const createBooking = async (req, res) => {
  try {
    const { flightId, category, weight, dimensions, description, notes } = req.body

    if (!flightId || !category || !weight || !dimensions || !description) {
      return res.status(400).json({ message: 'All fields are required.' })
    }

    // 1. Fetch flight
    const flight = await Flight.findById(flightId)
    if (!flight || !flight.isActive) {
      return res.status(404).json({ message: 'Flight not found or inactive.' })
    }

    // 2. Eligibility check (weight, dimensions, route policy)
    const { eligible, reason } = await checkEligibility(
      category, weight, dimensions, flight.from, flight.to
    )
    if (!eligible) {
      return res.status(422).json({ message: reason })
    }

    // 3. Slot availability
    if (flight.availableFor(category) <= 0) {
      return res.status(409).json({
        message: `No available slots for ${category} on this flight.`,
      })
    }

    // 4. Server-side price (source of truth — ignores any client-sent price)
    const { total: price } = await calculatePrice(category, weight)

    // 5. Create booking
    const booking = await Booking.create({
      userId: req.user._id, flightId, category,
      weight, dimensions, description,
      notes: notes ?? '', price, status: 'pending',
    })

    // 6. Increment flight slot counter
    await flight.bookSlot(category)

    // 7. Populate for response
    const populated = await Booking.findById(booking._id)
      .populate('flightId', 'code from to date')
      .populate('userId',   'name email')

    // 8. Send confirmation email (non-blocking — don't fail booking if email fails)
    sendBookingConfirmation(populated, req.user).catch(e =>
      console.error('Confirmation email failed:', e.message)
    )

    res.status(201).json(populated)
  } catch (err) {
    console.error('createBooking error:', err)
    res.status(500).json({ message: err.message || 'Failed to create booking.' })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/bookings/my
// @access  Passenger
// ─────────────────────────────────────────────────────────────────────────────
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate('flightId', 'code from to date')
      .sort({ createdAt: -1 })
    res.status(200).json(bookings)
  } catch (err) {
    console.error('getMyBookings error:', err)
    res.status(500).json({ message: 'Failed to fetch bookings.' })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/bookings
// @access  Staff + Admin
// ─────────────────────────────────────────────────────────────────────────────
export const getAllBookings = async (req, res) => {
  try {
    const filter = {}
    if (req.query.status)   filter.status   = req.query.status
    if (req.query.category) filter.category = req.query.category
    if (req.query.flightId) filter.flightId = req.query.flightId

    const bookings = await Booking.find(filter)
      .populate('flightId',   'code from to date')
      .populate('userId',     'name email')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 })

    res.status(200).json(bookings)
  } catch (err) {
    console.error('getAllBookings error:', err)
    res.status(500).json({ message: 'Failed to fetch bookings.' })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/bookings/:id
// @access  Passenger (own) | Staff | Admin
// ─────────────────────────────────────────────────────────────────────────────
export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('flightId', 'code from to date')
      .populate('userId',   'name email')

    if (!booking) return res.status(404).json({ message: 'Booking not found.' })

    if (
      req.user.role === 'passenger' &&
      booking.userId._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied.' })
    }

    res.status(200).json(booking)
  } catch (err) {
    console.error('getBookingById error:', err)
    res.status(500).json({ message: 'Failed to fetch booking.' })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @route   PATCH /api/bookings/:id/status
// @access  Staff + Admin
// ─────────────────────────────────────────────────────────────────────────────
export const updateBookingStatus = async (req, res) => {
  try {
    const { status, staffNote } = req.body

    if (!['approved','rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be "approved" or "rejected".' })
    }
    if (status === 'rejected' && !staffNote?.trim()) {
      return res.status(400).json({ message: 'A staff note is required when rejecting.' })
    }

    const booking = await Booking.findById(req.params.id)
    if (!booking) return res.status(404).json({ message: 'Booking not found.' })
    if (booking.status !== 'pending') {
      return res.status(409).json({ message: 'Only pending bookings can be reviewed.' })
    }

    // Update
    booking.status     = status
    booking.staffNote  = staffNote ?? ''
    booking.reviewedBy = req.user._id
    booking.reviewedAt = new Date()
    await booking.save()

    // Release slot on rejection
    if (status === 'rejected') {
      const flight = await Flight.findById(booking.flightId)
      if (flight) await flight.releaseSlot(booking.category)
    }

    const populated = await Booking.findById(booking._id)
      .populate('flightId',   'code from to date')
      .populate('userId',     'name email')
      .populate('reviewedBy', 'name')

    // Send status email to passenger (non-blocking)
    const passenger = await User.findById(booking.userId)
    if (passenger) {
      const emailFn = status === 'approved' ? sendBookingApproved : sendBookingRejected
      emailFn(populated, passenger).catch(e =>
        console.error(`${status} email failed:`, e.message)
      )
    }

    res.status(200).json(populated)
  } catch (err) {
    console.error('updateBookingStatus error:', err)
    res.status(500).json({ message: 'Failed to update booking status.' })
  }
}