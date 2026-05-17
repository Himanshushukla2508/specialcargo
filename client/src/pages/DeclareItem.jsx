import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

// ── Pricing rules (mirrors server-side engine) ────────────────────────────────
const PRICING = {
  sports:     { base: 800,   perKg: 80,  label: 'Sports kit'        },
  instrument: { base: 1200,  perKg: 100, label: 'Instrument'        },
  animal:     { base: 2500,  perKg: 150, label: 'Live animal'       },
  oversized:  { base: 600,   perKg: 60,  label: 'Oversized baggage' },
  medical:    { base: 0,     perKg: 0,   label: 'Medical equipment' },
  artwork:    { base: 1500,  perKg: 120, label: 'Fragile artwork'   },
  cycle:      { base: 900,   perKg: 70,  label: 'Cycle / board'     },
  hazardous:  { base: 3000,  perKg: 200, label: 'Hazardous goods'   },
}

const CATEGORIES = [
  { key: 'sports',     icon: '⚽', desc: 'Bats, rackets, gear bags',      note: 'Max 32 kg'          },
  { key: 'instrument', icon: '🎸', desc: 'Guitars, violins, flutes',      note: 'Hard case required' },
  { key: 'animal',     icon: '🐾', desc: 'Pets on select routes',         note: 'Vet certificate needed' },
  { key: 'oversized',  icon: '📦', desc: 'Items over standard size',      note: 'Max 150 cm any side' },
  { key: 'medical',    icon: '🩺', desc: 'Wheelchairs, CPAP devices',     note: 'Free of charge'     },
  { key: 'artwork',    icon: '🖼️', desc: 'Canvas, sculptures',            note: 'Fragile handling'   },
  { key: 'cycle',      icon: '🚲', desc: 'Bikes, surfboards, skis',       note: 'Must be deflated'   },
  { key: 'hazardous',  icon: '⚗️', desc: 'Chemicals, compressed gases',   note: 'Special approval'   },
]

const STEPS = ['Select flight', 'Declare item', 'Review & pay']

const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN')

// ── Step indicator ────────────────────────────────────────────────────────────
function StepBar({ current }) {
  return (
    <div className="flex items-center mb-8">
      {STEPS.map((label, i) => {
        const done   = i < current
        const active = i === current
        return (
          <div key={label} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2 transition-all
                ${done   ? 'bg-green-500  border-green-500  text-white'      : ''}
                ${active ? 'bg-[#0a3d8f] border-[#0a3d8f]  text-white'      : ''}
                ${!done && !active ? 'bg-white border-gray-200 text-gray-400' : ''}`}
              >
                {done ? '✓' : i + 1}
              </div>
              <span className={`text-xs mt-1 whitespace-nowrap
                ${active ? 'text-[#0a3d8f] font-medium' : 'text-gray-400'}`}>
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-2 mb-4 transition-all ${done ? 'bg-green-400' : 'bg-gray-200'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Reusable input wrapper ────────────────────────────────────────────────────
function Field({ label, error, children }) {
  return (
    <div>
      <label className="block text-sm text-gray-600 mb-1.5">{label}</label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  )
}

const inputCls = (err) =>
  `w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 transition
   ${err ? 'border-red-300 focus:ring-red-200' : 'border-gray-200 focus:ring-[#0a3d8f]/30 focus:border-[#0a3d8f]'}`

// ─────────────────────────────────────────────────────────────────────────────
export default function DeclareItem() {
  const navigate = useNavigate()

  const [step, setStep]         = useState(0)
  const [flights, setFlights]   = useState([])
  const [loading, setLoading]   = useState(false)
  const [errors,  setErrors]    = useState({})
  const [submitting, setSub]    = useState(false)
  const [apiErr,  setApiErr]    = useState('')

  const [form, setForm] = useState({
    flightId:    '',
    category:    '',
    weight:      '',
    length:      '',
    breadth:     '',
    height:      '',
    description: '',
    notes:       '',
  })

  // Derived price
  const price = (() => {
    const rule = PRICING[form.category]
    if (!rule || !form.weight) return null
    const w      = parseFloat(form.weight)
    const base   = rule.base
    const wCharge = w * rule.perKg
    const slot   = 150
    const total  = base + wCharge + slot
    return { base, wCharge, slot, total }
  })()

  // Load flights from API (falls back to mock data if API not ready)
  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const { data } = await api.get('/flights')
        setFlights(data)
      } catch {
        // Mock data for development
        setFlights([
          { _id: 'f1', code: 'AI 101', from: 'DEL', to: 'BOM', date: '2025-05-14', slotsLeft: 8  },
          { _id: 'f2', code: 'AI 202', from: 'BLR', to: 'DEL', date: '2025-05-15', slotsLeft: 3  },
          { _id: 'f3', code: 'AI 305', from: 'BOM', to: 'BLR', date: '2025-05-16', slotsLeft: 10 },
          { _id: 'f4', code: 'AI 410', from: 'HYD', to: 'CCU', date: '2025-05-17', slotsLeft: 0  },
          { _id: 'f5', code: 'AI 550', from: 'DEL', to: 'BLR', date: '2025-05-18', slotsLeft: 5  },
        ])
      }
      setLoading(false)
    }
    load()
  }, [])

  const set = (field, value) => {
    setErrors({})
    setApiErr('')
    setForm((f) => ({ ...f, [field]: value }))
  }

  // ── Validators ────────────────────────────────────────────────────────────
  const validateStep0 = () => {
    const e = {}
    if (!form.flightId) e.flightId = 'Please select a flight.'
    return e
  }

  const validateStep1 = () => {
    const e = {}
    if (!form.category)       e.category    = 'Please select an item type.'
    if (!form.weight)         e.weight      = 'Weight is required.'
    else if (+form.weight <= 0 || +form.weight > 150)
                              e.weight      = 'Weight must be between 1 and 150 kg.'
    if (!form.length)         e.length      = 'Required.'
    if (!form.breadth)        e.breadth     = 'Required.'
    if (!form.height)         e.height      = 'Required.'
    if (!form.description.trim()) e.description = 'Please describe your item briefly.'
    return e
  }

  const next = () => {
    const e = step === 0 ? validateStep0() : step === 1 ? validateStep1() : {}
    if (Object.keys(e).length) return setErrors(e)
    setStep((s) => s + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const back = () => {
    setErrors({})
    setStep((s) => s - 1)
  }

  // ── Submit ────────────────────────────────────────────────────────────────
  const submit = async () => {
    setSub(true)
    try {
      const { data } = await api.post('/bookings', {
        flightId:    form.flightId,
        category:    form.category,
        weight:      +form.weight,
        dimensions:  { length: +form.length, breadth: +form.breadth, height: +form.height },
        description: form.description,
        notes:       form.notes,
        price:       price?.total,
      })
      // Pass booking to confirmation page via state
      navigate('/confirm', { state: { booking: data } })
    } catch (err) {
      setApiErr(err.response?.data?.message || 'Booking failed. Please try again.')
    }
    setSub(false)
  }

  const selectedFlight = flights.find((f) => f._id === form.flightId)

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">

        {/* Page title */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-800">Book a special item</h1>
          <p className="text-sm text-gray-500 mt-1">
            Complete all steps to confirm your special item request.
          </p>
        </div>

        <StepBar current={step} />

        {/* ── STEP 0 — Select flight ─────────────────────────────────────── */}
        {step === 0 && (
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-5">
            <h2 className="text-base font-medium text-gray-800">Select your flight</h2>

            {loading ? (
              <div className="flex justify-center py-8">
                <div className="w-8 h-8 border-4 border-[#0a3d8f] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div className="space-y-3">
                {flights.map((f) => {
                  const full     = f.slotsLeft === 0
                  const selected = form.flightId === f._id
                  return (
                    <button
                      key={f._id}
                      type="button"
                      disabled={full}
                      onClick={() => set('flightId', f._id)}
                      className={`w-full flex items-center justify-between border rounded-xl px-5 py-4 transition text-left
                        ${full     ? 'opacity-40 cursor-not-allowed border-gray-200 bg-gray-50' : ''}
                        ${selected ? 'border-[#0a3d8f] bg-[#e6f1fb]' : 'border-gray-200 hover:border-[#0a3d8f] bg-white'}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <div className="text-base font-semibold text-gray-800">{f.from}</div>
                          <div className="text-xs text-gray-400">Origin</div>
                        </div>
                        <div className="text-gray-300 text-lg">✈</div>
                        <div className="text-center">
                          <div className="text-base font-semibold text-gray-800">{f.to}</div>
                          <div className="text-xs text-gray-400">Destination</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-700">{f.code}</div>
                        <div className="text-xs text-gray-400">
                          {new Date(f.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                        <div className={`text-xs mt-0.5 font-medium ${full ? 'text-red-500' : 'text-green-600'}`}>
                          {full ? 'Slots full' : `${f.slotsLeft} slots left`}
                        </div>
                      </div>
                      {selected && <div className="ml-3 text-[#0a3d8f] text-lg">✓</div>}
                    </button>
                  )
                })}
              </div>
            )}

            {errors.flightId && (
              <p className="text-red-500 text-sm">{errors.flightId}</p>
            )}

            <div className="pt-2">
              <button onClick={next}
                className="w-full bg-[#0a3d8f] text-white font-medium py-2.5 rounded-lg hover:bg-[#0d4aad] transition">
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 1 — Declare item ──────────────────────────────────────── */}
        {step === 1 && (
          <div className="space-y-5">

            {/* Category picker */}
            <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
              <h2 className="text-base font-medium text-gray-800 mb-4">Item type</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {CATEGORIES.map((cat) => {
                  const sel = form.category === cat.key
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => set('category', cat.key)}
                      className={`flex flex-col items-center text-center border rounded-xl p-3 transition gap-1
                        ${sel ? 'border-[#0a3d8f] bg-[#e6f1fb]' : 'border-gray-200 hover:border-[#0a3d8f] bg-white'}`}
                    >
                      <span className="text-2xl">{cat.icon}</span>
                      <span className={`text-xs font-medium ${sel ? 'text-[#0a3d8f]' : 'text-gray-700'}`}>
                        {PRICING[cat.key].label}
                      </span>
                      <span className="text-[10px] text-gray-400 leading-tight">{cat.note}</span>
                    </button>
                  )
                })}
              </div>
              {errors.category && <p className="text-red-500 text-xs mt-2">{errors.category}</p>}
            </div>

            {/* Details */}
            <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="text-base font-medium text-gray-800">Item details</h2>

              <Field label="Weight (kg)" error={errors.weight}>
                <input
                  type="number" min="0.1" max="150" step="0.1"
                  value={form.weight}
                  onChange={(e) => set('weight', e.target.value)}
                  placeholder="e.g. 12"
                  className={inputCls(errors.weight)}
                />
              </Field>

              <div>
                <label className="block text-sm text-gray-600 mb-1.5">
                  Dimensions (cm) — Length × Breadth × Height
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {['length','breadth','height'].map((dim) => (
                    <div key={dim}>
                      <input
                        type="number" min="1" step="1"
                        value={form[dim]}
                        onChange={(e) => set(dim, e.target.value)}
                        placeholder={dim.charAt(0).toUpperCase() + dim.slice(1)}
                        className={inputCls(errors[dim])}
                      />
                      {errors[dim] && <p className="text-red-500 text-xs mt-1">{errors[dim]}</p>}
                    </div>
                  ))}
                </div>
              </div>

              <Field label="Item description" error={errors.description}>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                  placeholder="e.g. Cricket kit bag with pads and helmet"
                  className={inputCls(errors.description)}
                />
              </Field>

              <Field label="Special handling notes (optional)">
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => set('notes', e.target.value)}
                  placeholder="e.g. Handle with care — fragile contents"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d8f]/30 focus:border-[#0a3d8f] transition resize-none"
                />
              </Field>
            </div>

            {/* Live pricing card */}
            {price && (
              <div className="bg-[#e6f1fb] border border-blue-200 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-[#0a3d8f]">Live price estimate</h3>
                  <span className="text-2xl font-semibold text-[#0a3d8f]">{fmt(price.total)}</span>
                </div>
                <div className="space-y-1.5">
                  {[
                    ['Base charge',    fmt(price.base)  ],
                    [`Weight (${form.weight} kg × ₹${PRICING[form.category].perKg}/kg)`, fmt(price.wCharge)],
                    ['Slot handling fee', fmt(price.slot)],
                  ].map(([label, val]) => (
                    <div key={label} className="flex justify-between text-xs text-blue-700">
                      <span>{label}</span>
                      <span>{val}</span>
                    </div>
                  ))}
                  <div className="border-t border-blue-200 pt-1.5 flex justify-between text-sm font-medium text-[#0a3d8f]">
                    <span>Total</span>
                    <span>{fmt(price.total)}</span>
                  </div>
                </div>
                {form.category === 'medical' && (
                  <p className="text-xs text-green-700 mt-2 font-medium">
                    ✓ Medical equipment is carried free of charge.
                  </p>
                )}
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={back}
                className="flex-1 border border-gray-200 text-gray-600 font-medium py-2.5 rounded-lg hover:bg-gray-50 transition">
                ← Back
              </button>
              <button onClick={next}
                className="flex-2 flex-1 bg-[#0a3d8f] text-white font-medium py-2.5 rounded-lg hover:bg-[#0d4aad] transition">
                Review booking →
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 2 — Review & pay ──────────────────────────────────────── */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
              <h2 className="text-base font-medium text-gray-800 mb-5">Booking summary</h2>

              {/* Flight */}
              <div className="mb-5 pb-5 border-b border-gray-100">
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Flight</p>
                {selectedFlight && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xl font-semibold text-gray-800">{selectedFlight.from}</span>
                      <span className="text-gray-300">✈</span>
                      <span className="text-xl font-semibold text-gray-800">{selectedFlight.to}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-700">{selectedFlight.code}</div>
                      <div className="text-xs text-gray-400">
                        {new Date(selectedFlight.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Item details */}
              <div className="mb-5 pb-5 border-b border-gray-100">
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-3">Item details</p>
                <div className="space-y-2">
                  {[
                    ['Type',        CATEGORIES.find(c => c.key === form.category)?.icon + ' ' + PRICING[form.category]?.label],
                    ['Weight',      `${form.weight} kg`],
                    ['Dimensions',  `${form.length} × ${form.breadth} × ${form.height} cm`],
                    ['Description', form.description],
                    form.notes && ['Notes', form.notes],
                  ].filter(Boolean).map(([k, v]) => (
                    <div key={k} className="flex justify-between text-sm">
                      <span className="text-gray-400">{k}</span>
                      <span className="text-gray-800 font-medium text-right max-w-[60%]">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price breakdown */}
              {price && (
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide mb-3">Price breakdown</p>
                  <div className="space-y-2">
                    {[
                      ['Base charge',       fmt(price.base)   ],
                      ['Weight surcharge',  fmt(price.wCharge)],
                      ['Slot handling fee', fmt(price.slot)   ],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between text-sm">
                        <span className="text-gray-500">{k}</span>
                        <span className="text-gray-700">{v}</span>
                      </div>
                    ))}
                    <div className="border-t border-gray-100 pt-2 flex justify-between">
                      <span className="text-sm font-medium text-gray-800">Total (mock payment)</span>
                      <span className="text-lg font-semibold text-[#0a3d8f]">{fmt(price.total)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Terms notice */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 text-xs text-amber-800 leading-relaxed">
              ⚠️ This is a <strong>mock payment</strong> — no real charge will be made.
              Your booking will be pending staff approval after confirmation.
            </div>

            {apiErr && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
                {apiErr}
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={back}
                className="flex-1 border border-gray-200 text-gray-600 font-medium py-2.5 rounded-lg hover:bg-gray-50 transition">
                ← Back
              </button>
              <button onClick={submit} disabled={submitting}
                className="flex-1 bg-[#0a3d8f] text-white font-medium py-2.5 rounded-lg hover:bg-[#0d4aad] transition disabled:opacity-60 flex items-center justify-center gap-2">
                {submitting
                  ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Confirming…</>
                  : `Confirm & pay ${price ? fmt(price.total) : ''}`}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}