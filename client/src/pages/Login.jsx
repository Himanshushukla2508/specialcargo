import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login, error, setError } = useAuth()
  const navigate = useNavigate()

  const [form, setForm]       = useState({ email: '', password: '' })
  const [submitting, setSub]  = useState(false)
  const [showPass, setShowP]  = useState(false)

  const handle = (e) => {
    setError('')
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) return setError('Please fill in all fields.')
    setSub(true)
    await login(form)
    setSub(false)
  }

  // Quick-fill demo credentials
  const demoLogin = (role) => {
    const creds = {
      passenger: { email: 'passenger@demo.com', password: 'demo1234' },
      staff:     { email: 'staff@demo.com',     password: 'demo1234' },
      admin:     { email: 'admin@demo.com',      password: 'demo1234' },
    }
    setForm(creds[role])
    setError('')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">

        {/* Card */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">

          {/* Card header */}
          <div className="bg-[#0a3d8f] px-8 pt-8 pb-6 text-white text-center">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mx-auto mb-3 text-2xl">
              ✈️
            </div>
            <h1 className="text-xl font-semibold">Welcome back</h1>
            <p className="text-blue-200 text-sm mt-1">Sign in to AirCargo Special</p>
          </div>

          {/* Form */}
          <form onSubmit={submit} className="px-8 py-7 space-y-5">

            {/* Error banner */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
                {error}
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-sm text-gray-600 mb-1.5">Email address</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handle}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d8f]/30 focus:border-[#0a3d8f] transition"
              />
            </div>

            {/* Password */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm text-gray-600">Password</label>
                <span className="text-xs text-[#0a3d8f] cursor-pointer hover:underline">
                  Forgot password?
                </span>
              </div>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handle}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d8f]/30 focus:border-[#0a3d8f] transition pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowP(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                >
                  {showPass ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#0a3d8f] text-white font-medium py-2.5 rounded-lg hover:bg-[#0d4aad] transition disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {submitting
                ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Signing in…</>
                : 'Sign in'
              }
            </button>

            <p className="text-center text-sm text-gray-500">
              Don't have an account?{' '}
              <span
                onClick={() => navigate('/register')}
                className="text-[#0a3d8f] font-medium cursor-pointer hover:underline"
              >
                Register here
              </span>
            </p>
          </form>

          {/* Demo credentials */}
          <div className="border-t border-gray-100 px-8 py-5 bg-gray-50">
            <p className="text-xs text-gray-400 text-center mb-3">Quick demo login</p>
            <div className="flex gap-2">
              {['passenger','staff','admin'].map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => demoLogin(role)}
                  className="flex-1 text-xs border border-gray-200 bg-white rounded-lg py-2 capitalize text-gray-600 hover:border-[#0a3d8f] hover:text-[#0a3d8f] transition"
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}