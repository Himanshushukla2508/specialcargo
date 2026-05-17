import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

const AuthContext = createContext(null)

// Role → redirect path after login
const ROLE_HOME = {
  passenger: '/dashboard',
  staff:     '/staff',
  admin:     '/admin',
}

export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true)  // true while reading localStorage
  const [error,   setError]   = useState('')

  // On mount: rehydrate user from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('user')
    const token  = localStorage.getItem('token')
    if (stored && token) setUser(JSON.parse(stored))
    setLoading(false)
  }, [])

  // ── Register ──────────────────────────────────────────────
  const register = async ({ name, email, password, role }) => {
    setError('')
    try {
      const { data } = await api.post('/auth/register', { name, email, password, role })
      localStorage.setItem('token', data.token)
      localStorage.setItem('user',  JSON.stringify(data.user))
      setUser(data.user)
      navigate(ROLE_HOME[data.user.role] || '/')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.')
    }
  }

  // ── Login ─────────────────────────────────────────────────
  const login = async ({ email, password }) => {
    setError('')
    try {
      const { data } = await api.post('/auth/login', { email, password })
      localStorage.setItem('token', data.token)
      localStorage.setItem('user',  JSON.stringify(data.user))
      setUser(data.user)
      navigate(ROLE_HOME[data.user.role] || '/')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.')
    }
  }

  // ── Logout ────────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    navigate('/login')
  }

  return (
    <AuthContext.Provider value={{ user, loading, error, setError, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook — use anywhere: const { user, login } = useAuth()
export const useAuth = () => useContext(AuthContext)