import { Router }         from 'express'
import { register,
         login,
         getMe,
         updatePassword } from '../Controllers/authController.js'
import { protect }        from '../middleware/auth.js'

const router = Router()

// Public
router.post('/register', register)
router.post('/login',    login)

// Private (token required)
router.get ('/me',              protect, getMe)
router.put ('/update-password', protect, updatePassword)

export default router
