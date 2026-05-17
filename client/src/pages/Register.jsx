import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const roles = [
  { value: 'passenger', label: 'Passenger', icon: '🧳', desc: 'Book & track special items' },
  { value: 'staff',     label: 'Staff',     icon: '🪪', desc: 'Review & approve requests' },
  { value: 'admin',     label: 'Admin',     icon: '🛡️', desc: 'Manage policies & analytics' },
]

export default function Register() {
  const { register, error, setError } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '', email: '', password: '', confirm: '', role: 'passenger',
  })
  const [submitting, setSub] = useState(false)
  const [showPass,   setShowP] = useState(false)
  const [fieldErr,   setFieldErr] = useState({})

  const handle = (e) => {
    setError('')
    setFieldErr({})
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const validate = () => {
    const errs = {}
    if (!form.name.trim())              errs.name     = 'Full name is required.'
    if (!form.email.includes('@'))      errs.email    = 'Enter a valid email.'
    if (form.password.length < 6)       errs.password = 'Password must be at least 6 characters.'
    if (form.password !== form.confirm) errs.confirm  = 'Passwords do not match.'
    return errs
  }

  const submit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) return setFieldErr(errs)
    setSub(true)
    await register({ name: form.name, email: form.email, password: form.password, role: form.role })
    setSub(false)
  }

  // Password strength
  const strength = (() => {
    const p = form.password
    if (!p) return null
    if (p.length < 6)                            return { label: 'Too short', color: 'bg-red-400',    w: 'w-1/4' }
    if (p.length < 8)                            return { label: 'Weak',      color: 'bg-orange-400', w: 'w-2/4' }
    if (/[A-Z]/.test(p) && /[0-9]/.test(p))     return { label: 'Strong',    color: 'bg-green-500',  w: 'w-full' }
    return                                              { label: 'Fair',      color: 'bg-yellow-400', w: 'w-3/4' }
  })()

  const inputCls = (field) =>
    `w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 transition
     ${fieldErr[field]
       ? 'border-red-300 focus:ring-red-200 focus:border-red-400'
       : 'border-gray-200 focus:ring-[#0a3d8f]/30 focus:border-[#0a3d8f]'}`

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">

          {/* Header */}
          <div className="bg-[#0a3d8f] px-8 pt-8 pb-6 text-white text-center">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mx-auto mb-3 text-2xl">
              ✈️
            </div>
            <h1 className="text-xl font-semibold">Create your account</h1>
            <p className="text-blue-200 text-sm mt-1">Join AirCargo Special today</p>
          </div>

          <form onSubmit={submit} className="px-8 py-7 space-y-5">

            {/* API error */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
                {error}
              </div>
            )}

            {/* Role selector */}
            <div>
              <label className="block text-sm text-gray-600 mb-2">I am a…</label>
              <div className="grid grid-cols-3 gap-2">
                {roles.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setForm({ ...form, role: r.value })}
                    className={`flex flex-col items-center gap-1 border rounded-xl p-3 text-center transition
                      ${form.role === r.value
                        ? 'border-[#0a3d8f] bg-[#e6f1fb] text-[#0a3d8f]'
                        : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
                  >
                    <span className="text-xl">{r.icon}</span>
                    <span className="text-xs font-medium">{r.label}</span>
                    <span className="text-[10px] text-gray-400 leading-tight hidden sm:block">{r.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Full name */}
            <div>
              <label className="block text-sm text-gray-600 mb-1.5">Full name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handle}
                placeholder="Himanshu Shukla"
                autoComplete="name"
                className={inputCls('name')}
              />
              {fieldErr.name && <p className="text-red-500 text-xs mt-1">{fieldErr.name}</p>}
            </div>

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
                className={inputCls('email')}
              />
              {fieldErr.email && <p className="text-red-500 text-xs mt-1">{fieldErr.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm text-gray-600 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handle}
                  placeholder="Min. 6 characters"
                  autoComplete="new-password"
                  className={inputCls('password') + ' pr-10'}
                />
                <button
                  type="button"
                  onClick={() => setShowP(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                >
                  {showPass ? 'Hide' : 'Show'}
                </button>
              </div>
              {/* Strength bar */}
              {strength && (
                <div className="mt-2">
                  <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${strength.color} ${strength.w}`} />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{strength.label}</p>
                </div>
              )}
              {fieldErr.password && <p className="text-red-500 text-xs mt-1">{fieldErr.password}</p>}
            </div>

            {/* Confirm password */}
            <div>
              <label className="block text-sm text-gray-600 mb-1.5">Confirm password</label>
              <input
                type={showPass ? 'text' : 'password'}
                name="confirm"
                value={form.confirm}
                onChange={handle}
                placeholder="Re-enter password"
                autoComplete="new-password"
                className={inputCls('confirm')}
              />
              {fieldErr.confirm && <p className="text-red-500 text-xs mt-1">{fieldErr.confirm}</p>}
            </div>

            {/* Terms */}
            <p className="text-xs text-gray-400 text-center leading-relaxed">
              By registering you agree to AirCargo Special's terms of service
              and special item handling policies.
            </p>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#0a3d8f] text-white font-medium py-2.5 rounded-lg hover:bg-[#0d4aad] transition disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {submitting
                ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Creating account…</>
                : 'Create account'
              }
            </button>

            <p className="text-center text-sm text-gray-500">
              Already have an account?{' '}
              <span
                onClick={() => navigate('/login')}
                className="text-[#0a3d8f] font-medium cursor-pointer hover:underline"
              >
                Sign in
              </span>
            </p>

          </form>
        </div>
      </div>
    </div>
  )
}