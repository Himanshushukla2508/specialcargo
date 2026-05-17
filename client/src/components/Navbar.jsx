import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

const navLinks = [
  { label: 'Home',        path: '/'          },
  { label: 'Book Item',   path: '/declare'   },
  { label: 'My Bookings', path: '/dashboard' },
  { label: 'Help',        path: '/about'     },
]

export default function Navbar() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const [open, setOpen] = useState(false)

  // Read user from localStorage (set on login)
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path

  return (
    <nav className="bg-[#0a3d8f] sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">

          {/* Brand */}
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => navigate('/')}
          >
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-[#0a3d8f] font-bold text-sm">
              ✈
            </div>
            <span className="text-white font-medium text-base">AirCargo Special</span>
          </div>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <button
                key={link.path}
                onClick={() => navigate(link.path)}
                className={`px-3 py-1.5 rounded-md text-sm transition ${
                  isActive(link.path)
                    ? 'bg-white/20 text-white font-medium'
                    : 'text-blue-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                {link.label}
              </button>
            ))}

            {/* Role-based links */}
            {user?.role === 'staff' && (
              <button
                onClick={() => navigate('/staff')}
                className={`px-3 py-1.5 rounded-md text-sm transition ${
                  isActive('/staff') ? 'bg-white/20 text-white font-medium' : 'text-blue-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                Staff Panel
              </button>
            )}
            {user?.role === 'admin' && (
              <button
                onClick={() => navigate('/admin')}
                className={`px-3 py-1.5 rounded-md text-sm transition ${
                  isActive('/admin') ? 'bg-white/20 text-white font-medium' : 'text-blue-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                Admin Panel
              </button>
            )}
          </div>

          {/* Auth buttons */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-white text-sm font-medium">{user.name}</div>
                  <div className="text-blue-200 text-xs capitalize">{user.role}</div>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-white/10 border border-white/20 text-white text-sm px-3 py-1.5 rounded-lg hover:bg-white/20 transition"
                >
                  Logout
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => navigate('/login')}
                  className="text-blue-100 text-sm px-3 py-1.5 hover:text-white transition"
                >
                  Login
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="bg-white text-[#0a3d8f] text-sm font-medium px-4 py-1.5 rounded-lg hover:bg-blue-50 transition"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-white p-1"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {open
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden pb-3 border-t border-white/10 mt-1 pt-2 flex flex-col gap-1">
            {navLinks.map((link) => (
              <button
                key={link.path}
                onClick={() => { navigate(link.path); setOpen(false) }}
                className={`text-left px-3 py-2 rounded-md text-sm ${
                  isActive(link.path)
                    ? 'bg-white/20 text-white font-medium'
                    : 'text-blue-100 hover:bg-white/10'
                }`}
              >
                {link.label}
              </button>
            ))}
            {!user ? (
              <div className="flex gap-2 mt-2 px-3">
                <button onClick={() => { navigate('/login'); setOpen(false) }}
                  className="flex-1 border border-white/30 text-white text-sm py-2 rounded-lg">
                  Login
                </button>
                <button onClick={() => { navigate('/register'); setOpen(false) }}
                  className="flex-1 bg-white text-[#0a3d8f] text-sm font-medium py-2 rounded-lg">
                  Sign Up
                </button>
              </div>
            ) : (
              <button onClick={handleLogout}
                className="mx-3 mt-2 border border-white/30 text-white text-sm py-2 rounded-lg">
                Logout
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}