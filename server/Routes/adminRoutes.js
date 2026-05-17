import { Router }          from 'express'
import { getStats,
         getCategories, updateCategory,
         getPolicies,   updatePolicy,
         getUsers,      toggleUser }   from '../controllers/adminController.js'
import { protect, authorise }          from '../middleware/auth.js'

const router = Router()

// All admin routes require login + admin role
router.use(protect, authorise('admin'))

router.get  ('/stats',              getStats)

router.get  ('/categories',         getCategories)
router.put  ('/categories/:id',     updateCategory)

router.get  ('/policies',           getPolicies)
router.put  ('/policies/:id',       updatePolicy)

router.get  ('/users',              getUsers)
router.patch('/users/:id/toggle',   toggleUser)

export default router