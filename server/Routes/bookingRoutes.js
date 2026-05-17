// ─── routes/bookingRoutes.js ──────────────────────────────────────────────────
import { Router }                              from 'express'
import { createBooking, getMyBookings,
         getAllBookings, getBookingById,
         updateBookingStatus }                 from '../controllers/bookingController.js'
import { protect, authorise }                  from '../middleware/auth.js'

const router2 = Router()

router2.post  ('/',                protect, authorise('passenger'),        createBooking)
router2.get   ('/my',              protect, authorise('passenger'),        getMyBookings)
router2.get   ('/',                protect, authorise('staff','admin'),    getAllBookings)
router2.get   ('/:id',             protect,                                getBookingById)
router2.patch ('/:id/status',      protect, authorise('staff','admin'),    updateBookingStatus)

export default router2