import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * Wraps any route that requires login.
 * Optionally pass `roles={['staff','admin']}` to restrict by role.
 *
 * Usage in App.jsx:
 *   <Route path="/dashboard" element={
 *     <ProtectedRoute roles={['passenger']}>
 *       <PassengerDashboard />
 *     </ProtectedRoute>
 *   } />
 */
export default function ProtectedRoute({ children, roles = [] }) {
  const { user, loading } = useAuth()

  // Still reading localStorage — render nothing yet
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-[#0a3d8f] border-t-transparent rounded-full animate-spin" />
    </div>
  )

  // Not logged in
  if (!user) return <Navigate to="/login" replace />

  // Logged in but wrong role
  if (roles.length > 0 && !roles.includes(user.role))
    return <Navigate to="/" replace />

  return children
}