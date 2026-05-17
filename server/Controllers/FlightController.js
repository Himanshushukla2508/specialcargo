import Flight from '../models/Flight.js'

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/flights
// @access  Public
// Returns all active upcoming flights with slot info
// ─────────────────────────────────────────────────────────────────────────────
export const getFlights = async (req, res) => {
  try {
    const flights = await Flight.find({
      isActive: true,
      date:     { $gte: new Date() },   // only upcoming
    }).sort({ date: 1 })

    // Shape response: add slotsLeft per flight
    const data = flights.map(f => ({
      _id:      f._id,
      code:     f.code,
      from:     f.from,
      to:       f.to,
      date:     f.date,
      slotsLeft: f.slots.reduce((sum, s) => sum + (s.total - s.booked), 0),
      slots:    f.slots,
    }))

    res.status(200).json(data)
  } catch (err) {
    console.error('getFlights error:', err)
    res.status(500).json({ message: 'Failed to fetch flights.' })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/flights/:id
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
export const getFlightById = async (req, res) => {
  try {
    const flight = await Flight.findById(req.params.id)
    if (!flight) return res.status(404).json({ message: 'Flight not found.' })
    res.status(200).json(flight)
  } catch (err) {
    console.error('getFlightById error:', err)
    res.status(500).json({ message: 'Failed to fetch flight.' })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @route   POST /api/flights
// @access  Admin only
// ─────────────────────────────────────────────────────────────────────────────
export const createFlight = async (req, res) => {
  try {
    const { code, from, to, date, slots } = req.body
    if (!code || !from || !to || !date || !slots?.length) {
      return res.status(400).json({ message: 'code, from, to, date and slots are required.' })
    }
    const flight = await Flight.create({ code, from, to, date, slots })
    res.status(201).json(flight)
  } catch (err) {
    console.error('createFlight error:', err)
    res.status(500).json({ message: 'Failed to create flight.' })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// @route   DELETE /api/flights/:id
// @access  Admin only
// ─────────────────────────────────────────────────────────────────────────────
export const deleteFlight = async (req, res) => {
  try {
    const flight = await Flight.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    )
    if (!flight) return res.status(404).json({ message: 'Flight not found.' })
    res.status(200).json({ message: 'Flight deactivated.' })
  } catch (err) {
    console.error('deleteFlight error:', err)
    res.status(500).json({ message: 'Failed to delete flight.' })
  }
}