
// ─── routes/flightRoutes.js ───────────────────────────────────────────────────
import { Router }                              from 'express'
import { getFlights, getFlightById,
         createFlight, deleteFlight }          from '../controllers/flightController.js'
import { protect, authorise }                  from '../middleware/auth.js'

const router = Router()

router.get ('/',     getFlights)                              // public
router.get ('/:id',  getFlightById)                           // public
router.post('/',     protect, authorise('admin'), createFlight)
router.delete('/:id',protect, authorise('admin'), deleteFlight)

export default router
