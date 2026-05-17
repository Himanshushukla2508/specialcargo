import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar              from './components/Navbar'
import ProtectedRoute      from './components/ProtectedRoute'
import Home                from './pages/Home'
import Login               from './pages/Login'
import Register            from './pages/Register'
import DeclareItem         from './pages/DeclareItem'
import BookingConfirmation from './pages/BookingConfirmation'
import PassengerDashboard  from './pages/PassengerDashboard'
import StaffDashboard      from './pages/StaffDashboard'
import AdminPanel          from './pages/AdminPanel'
import About               from './pages/About'

function App() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Routes>

        {/* Public routes */}
        <Route path="/"         element={<Home />} />
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/about"    element={<About />} />

        {/* Passenger only */}
        <Route path="/declare" element={
          <ProtectedRoute roles={['passenger']}>
            <DeclareItem />
          </ProtectedRoute>
        } />
        <Route path="/confirm" element={
          <ProtectedRoute roles={['passenger']}>
            <BookingConfirmation />
          </ProtectedRoute>
        } />
        <Route path="/dashboard" element={
          <ProtectedRoute roles={['passenger']}>
            <PassengerDashboard />
          </ProtectedRoute>
        } />

        {/* Staff only */}
        <Route path="/staff" element={
          <ProtectedRoute roles={['staff']}>
            <StaffDashboard />
          </ProtectedRoute>
        } />

        {/* Admin only */}
        <Route path="/admin" element={
          <ProtectedRoute roles={['admin']}>
            <AdminPanel />
          </ProtectedRoute>
        } />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </div>
  )
}

export default App