import { useState, useEffect, useRef } from 'react'
import api                              from '../services/api'
import { useAuth }                      from '../context/AuthContext'

// ── Constants ─────────────────────────────────────────────────────────────────
const STATUS_CFG = {
  pending:  { label: 'Pending',  bg: 'bg-amber-50',  text: 'text-amber-700',  dot: 'bg-amber-400',  border: 'border-amber-200' },
  approved: { label: 'Approved', bg: 'bg-green-50',  text: 'text-green-700',  dot: 'bg-green-500',  border: 'border-green-200' },
  rejected: { label: 'Rejected', bg: 'bg-red-50',    text: 'text-red-700',    dot: 'bg-red-400',    border: 'border-red-200'   },
}

const CAT_ICON = {
  sports: '⚽', instrument: '🎸', animal: '🐾', oversized: '📦',
  medical: '🩺', artwork: '🖼️', cycle: '🚲', hazardous: '⚗️',
}

const CAT_LABEL = {
  sports: 'Sports kit', instrument: 'Instrument', animal: 'Live animal',
  oversized: 'Oversized baggage', medical: 'Medical equipment',
  artwork: 'Fragile artwork', cycle: 'Cycle / board', hazardous: 'Hazardous goods',
}

const fmt  = (n) => '₹' + Number(n).toLocaleString('en-IN')
const fmtD = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const fmtT = (d) => new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })

// ── Mock data ─────────────────────────────────────────────────────────────────
const MOCK = [
  {
    _id: 'BK001', category: 'sports', status: 'pending', weight: 12, price: 1760,
    description: 'Cricket kit bag with pads, helmet and bat',
    notes: 'Please handle carefully — pads are fragile',
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    flightId:  { code: 'AI 101', from: 'DEL', to: 'BOM', date: new Date(Date.now() + 2 * 86400000).toISOString() },
    userId:    { name: 'Himanshu Shukla', email: 'himanshu@demo.com' },
    dimensions: { length: 90, breadth: 40, height: 35 },
  },
  {
    _id: 'BK002', category: 'animal', status: 'pending', weight: 8, price: 3100,
    description: 'Labrador retriever — IATA-approved crate',
    notes: 'Vet certificate will be provided at check-in',
    createdAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    flightId:  { code: 'AI 305', from: 'BOM', to: 'BLR', date: new Date(Date.now() + 1 * 86400000).toISOString() },
    userId:    { name: 'Priya Mehta', email: 'priya@demo.com' },
    dimensions: { length: 75, breadth: 55, height: 60 },
  },
  {
    _id: 'BK003', category: 'artwork', status: 'pending', weight: 5, price: 2350,
    description: 'Oil painting on canvas — custom wooden crate',
    notes: '',
    createdAt: new Date(Date.now() - 8 * 3600000).toISOString(),
    flightId:  { code: 'AI 202', from: 'BLR', to: 'DEL', date: new Date(Date.now() + 3 * 86400000).toISOString() },
    userId:    { name: 'Arjun Rao', email: 'arjun@demo.com' },
    dimensions: { length: 100, breadth: 80, height: 10 },
  },
  {
    _id: 'BK004', category: 'instrument', status: 'approved', weight: 5, price: 1700,
    description: 'Acoustic guitar in hard case',
    notes: '',
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    flightId:  { code: 'AI 410', from: 'HYD', to: 'CCU', date: new Date(Date.now() + 4 * 86400000).toISOString() },
    userId:    { name: 'Sneha Kulkarni', email: 'sneha@demo.com' },
    dimensions: { length: 115, breadth: 45, height: 20 },
    staffNote: 'Hard case verified. All good.',
    reviewedAt: new Date(Date.now() - 20 * 3600000).toISOString(),
  },
  {
    _id: 'BK005', category: 'oversized', status: 'rejected', weight: 35, price: 2700,
    description: 'Oversized golf bag with full club set',
    notes: '',
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    flightId:  { code: 'AI 550', from: 'DEL', to: 'BLR', date: new Date(Date.now() + 1 * 86400000).toISOString() },
    userId:    { name: 'Ravi Kumar', email: 'ravi@demo.com' },
    dimensions: { length: 160, breadth: 50, height: 50 },
    staffNote: 'Exceeds maximum dimension limit (150 cm) for this route.',
    reviewedAt: new Date(Date.now() - 40 * 3600000).toISOString(),
  },
  {
    _id: 'BK006', category: 'hazardous', status: 'pending', weight: 3, price: 3600,
    description: 'Compressed nitrogen cylinder for diving',
    notes: 'Certified by IATA hazmat. All papers ready.',
    createdAt: new Date(Date.now() - 30 * 60000).toISOString(),
    flightId:  { code: 'AI 101', from: 'DEL', to: 'BOM', date: new Date(Date.now() + 2 * 86400000).toISOString() },
    userId:    { name: 'Kavya Nair', email: 'kavya@demo.com' },
    dimensions: { length: 60, breadth: 25, height: 25 },
  },
]

// ── Sub-components ────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const c = STATUS_CFG[status] ?? STATUS_CFG.pending
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  )
}

function Avatar({ name }) {
  const initials = name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  return (
    <div className="w-8 h-8 rounded-full bg-[#e6f1fb] text-[#0a3d8f] flex items-center justify-center text-xs font-semibold shrink-0">
      {initials}
    </div>
  )
}

// ── Action modal (approve / reject) ───────────────────────────────────────────
function ActionModal({ booking, action, onConfirm, onClose, loading }) {
  const [note, setNote] = useState('')
  const ref = useRef(null)

  useEffect(() => { ref.current?.focus() }, [])

  if (!booking || !action) return null
  const isApprove = action === 'approved'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: 'rgba(0,0,0,0.4)' }} onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6"
        onClick={e => e.stopPropagation()}>

        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl mx-auto mb-4
          ${isApprove ? 'bg-green-50' : 'bg-red-50'}`}>
          {isApprove ? '✅' : '❌'}
        </div>

        <h2 className="text-base font-semibold text-gray-800 text-center mb-1">
          {isApprove ? 'Approve this booking?' : 'Reject this booking?'}
        </h2>
        <p className="text-sm text-gray-400 text-center mb-5">
          {CAT_LABEL[booking.category]} · {booking.userId?.name} · {booking.flightId?.from} → {booking.flightId?.to}
        </p>

        <div className="mb-5">
          <label className="block text-sm text-gray-600 mb-1.5">
            Staff note {isApprove ? '(optional)' : '(required — reason for rejection)'}
          </label>
          <textarea
            ref={ref}
            rows={3}
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder={isApprove
              ? 'e.g. Documents verified. Item cleared for boarding.'
              : 'e.g. Item exceeds dimension limit for this route.'}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d8f]/30 focus:border-[#0a3d8f] resize-none transition"
          />
        </div>

        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 border border-gray-200 text-gray-600 text-sm py-2.5 rounded-xl hover:bg-gray-50 transition">
            Cancel
          </button>
          <button
            onClick={() => onConfirm(note)}
            disabled={!isApprove && !note.trim() || loading}
            className={`flex-1 text-white text-sm py-2.5 rounded-xl font-medium transition disabled:opacity-50 flex items-center justify-center gap-2
              ${isApprove ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}>
            {loading
              ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processing…</>
              : isApprove ? 'Confirm approval' : 'Confirm rejection'
            }
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Booking detail panel (right side drawer) ──────────────────────────────────
function DetailPanel({ booking, onAction, onClose }) {
  if (!booking) return null
  const f = booking.flightId
  const u = booking.userId

  return (
    <div className="fixed inset-0 z-40 flex justify-end" onClick={onClose}
      style={{ background: 'rgba(0,0,0,0.25)' }}>
      <div className="bg-white h-full w-full max-w-sm shadow-xl overflow-y-auto"
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="bg-[#0a3d8f] text-white px-6 py-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium opacity-80">Booking #{booking._id}</span>
            <button onClick={onClose} className="text-white/60 hover:text-white text-xl leading-none">×</button>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-3xl">{CAT_ICON[booking.category]}</span>
            <div>
              <div className="font-semibold">{CAT_LABEL[booking.category]}</div>
              <div className="text-blue-200 text-sm">{f?.from} → {f?.to} · {f?.code}</div>
            </div>
          </div>
        </div>

        <div className="px-6 py-5 space-y-5">

          {/* Status */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Current status</span>
            <StatusBadge status={booking.status} />
          </div>

          {/* Passenger */}
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Passenger</p>
            <div className="flex items-center gap-3">
              <Avatar name={u?.name} />
              <div>
                <div className="text-sm font-medium text-gray-800">{u?.name}</div>
                <div className="text-xs text-gray-400">{u?.email}</div>
              </div>
            </div>
          </div>

          {/* Flight */}
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Flight details</p>
            <div className="space-y-1.5 text-sm">
              {[
                ['Route',    `${f?.from} → ${f?.to}`],
                ['Flight',   f?.code],
                ['Date',     fmtD(f?.date)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <span className="text-gray-400">{k}</span>
                  <span className="text-gray-800 font-medium">{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Item */}
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Item details</p>
            <div className="space-y-1.5 text-sm">
              {[
                ['Weight',      `${booking.weight} kg`],
                ['Dimensions',  `${booking.dimensions?.length} × ${booking.dimensions?.breadth} × ${booking.dimensions?.height} cm`],
                ['Description', booking.description],
                ['Amount',      fmt(booking.price)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2">
                  <span className="text-gray-400 shrink-0">{k}</span>
                  <span className="text-gray-800 font-medium text-right">{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Passenger notes */}
          {booking.notes && (
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-800">
              <p className="text-xs font-medium text-blue-500 mb-1">Passenger note</p>
              {booking.notes}
            </div>
          )}

          {/* Staff note (if already reviewed) */}
          {booking.staffNote && (
            <div className={`rounded-xl p-4 text-sm border
              ${booking.status === 'approved'
                ? 'bg-green-50 border-green-100 text-green-800'
                : 'bg-red-50 border-red-100 text-red-800'}`}>
              <p className="text-xs font-medium mb-1 opacity-70">Staff note</p>
              {booking.staffNote}
              {booking.reviewedAt && (
                <p className="text-xs opacity-60 mt-1">Reviewed on {fmtD(booking.reviewedAt)} at {fmtT(booking.reviewedAt)}</p>
              )}
            </div>
          )}

          {/* Submitted */}
          <div className="text-xs text-gray-400 text-center">
            Submitted {fmtD(booking.createdAt)} at {fmtT(booking.createdAt)}
          </div>

          {/* Action buttons — only for pending */}
          {booking.status === 'pending' && (
            <div className="flex gap-3 pt-2">
              <button onClick={() => onAction(booking, 'rejected')}
                className="flex-1 bg-red-50 text-red-700 border border-red-200 text-sm py-2.5 rounded-xl font-medium hover:bg-red-100 transition">
                Reject
              </button>
              <button onClick={() => onAction(booking, 'approved')}
                className="flex-1 bg-green-600 text-white text-sm py-2.5 rounded-xl font-medium hover:bg-green-700 transition">
                Approve
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function StaffDashboard() {
  const { user } = useAuth()

  const [bookings,  setBookings]  = useState([])
  const [loading,   setLoading]   = useState(true)
  const [actLoading,setActLoad]   = useState(false)
  const [detail,    setDetail]    = useState(null)   // booking in side panel
  const [modal,     setModal]     = useState({ booking: null, action: null })
  const [tab,       setTab]       = useState('pending')
  const [search,    setSearch]    = useState('')
  const [flightFilter, setFF]     = useState('all')
  const [toast,     setToast]     = useState(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const { data } = await api.get('/bookings')
        setBookings(data)
      } catch {
        setBookings(MOCK)
      }
      setLoading(false)
    }
    load()
  }, [])

  // ── Toast helper ──────────────────────────────────────────────────────────
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  // ── Confirm action ────────────────────────────────────────────────────────
  const handleConfirm = async (note) => {
    const { booking, action } = modal
    setActLoad(true)
    try {
      await api.patch(`/bookings/${booking._id}/status`, {
        status: action, staffNote: note,
      })
    } catch {
      // update locally for demo
    }
    setBookings(prev => prev.map(b =>
      b._id === booking._id
        ? { ...b, status: action, staffNote: note, reviewedAt: new Date().toISOString() }
        : b
    ))
    // also update detail panel if open
    if (detail?._id === booking._id) {
      setDetail(d => ({ ...d, status: action, staffNote: note, reviewedAt: new Date().toISOString() }))
    }
    showToast(
      action === 'approved'
        ? `Booking ${booking._id} approved successfully.`
        : `Booking ${booking._id} rejected.`,
      action === 'approved' ? 'success' : 'error'
    )
    setModal({ booking: null, action: null })
    setActLoad(false)
  }

  // ── Derived ───────────────────────────────────────────────────────────────
  const counts = {
    all:      bookings.length,
    pending:  bookings.filter(b => b.status === 'pending').length,
    approved: bookings.filter(b => b.status === 'approved').length,
    rejected: bookings.filter(b => b.status === 'rejected').length,
  }

  // Unique flight codes for filter dropdown
  const flights = ['all', ...new Set(bookings.map(b => b.flightId?.code).filter(Boolean))]

  const visible = bookings.filter(b => {
    const matchTab    = tab === 'all' || b.status === tab
    const matchFlight = flightFilter === 'all' || b.flightId?.code === flightFilter
    const q           = search.toLowerCase()
    const matchSearch = !q
      || b.userId?.name?.toLowerCase().includes(q)
      || CAT_LABEL[b.category]?.toLowerCase().includes(q)
      || b.flightId?.code?.toLowerCase().includes(q)
      || b.flightId?.from?.toLowerCase().includes(q)
      || b.flightId?.to?.toLowerCase().includes(q)
      || b.description?.toLowerCase().includes(q)
    return matchTab && matchFlight && matchSearch
  })

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Toast ───────────────────────────────────────────────────────── */}
      {toast && (
        <div className={`fixed top-4 right-4 z-[60] px-5 py-3 rounded-xl text-sm font-medium shadow-lg text-white transition-all
          ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
          {toast.type === 'success' ? '✓ ' : '✕ '}{toast.msg}
        </div>
      )}

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="bg-[#0a3d8f] text-white">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold">Staff review dashboard</h1>
              <p className="text-blue-200 text-sm mt-0.5">
                Logged in as {user?.name ?? 'Staff'} · {counts.pending} request{counts.pending !== 1 ? 's' : ''} pending
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="bg-amber-400 text-amber-900 font-semibold px-3 py-1 rounded-full text-xs">
                {counts.pending} pending
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">

        {/* ── Metric strip ────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total requests', value: counts.all,      color: 'text-[#0a3d8f]' },
            { label: 'Pending review', value: counts.pending,  color: 'text-amber-600' },
            { label: 'Approved today', value: counts.approved, color: 'text-green-600' },
            { label: 'Rejected today', value: counts.rejected, color: 'text-red-500'   },
          ].map(m => (
            <div key={m.label} className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm">
              <div className={`text-2xl font-semibold ${m.color}`}>{m.value}</div>
              <div className="text-sm text-gray-500 mt-0.5">{m.label}</div>
            </div>
          ))}
        </div>

        {/* ── Filters ─────────────────────────────────────────────────── */}
        <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
          {/* Tab bar */}
          <div className="flex gap-1 bg-white border border-gray-100 rounded-xl p-1 shadow-sm">
            {['pending','approved','rejected','all'].map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition
                  ${tab === t ? 'bg-[#0a3d8f] text-white' : 'text-gray-500 hover:text-gray-800'}`}>
                {t}
                <span className={`ml-1.5 text-xs ${tab === t ? 'text-blue-200' : 'text-gray-400'}`}>
                  {counts[t]}
                </span>
              </button>
            ))}
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            {/* Flight filter */}
            <select
              value={flightFilter}
              onChange={e => setFF(e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0a3d8f]/30 focus:border-[#0a3d8f] transition"
            >
              {flights.map(f => (
                <option key={f} value={f}>{f === 'all' ? 'All flights' : f}</option>
              ))}
            </select>

            {/* Search */}
            <div className="relative flex-1 md:w-64">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search passenger, item…"
                className="w-full pl-8 pr-4 py-2 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0a3d8f]/30 focus:border-[#0a3d8f] transition"
              />
            </div>
          </div>
        </div>

        {/* ── Table ───────────────────────────────────────────────────── */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">

          {/* Desktop header */}
          <div className="hidden lg:grid grid-cols-[2fr_1.5fr_1.2fr_0.8fr_0.8fr_160px] gap-4
                          px-6 py-3 bg-gray-50 border-b border-gray-100
                          text-xs font-medium text-gray-400 uppercase tracking-wide">
            <span>Passenger / Item</span>
            <span>Flight</span>
            <span>Submitted</span>
            <span>Weight</span>
            <span>Amount</span>
            <span>Action</span>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-16">
              <div className="w-8 h-8 border-4 border-[#0a3d8f] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : visible.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-4xl mb-3">📭</div>
              <p className="text-sm">No bookings match your filters.</p>
            </div>
          ) : (
            visible.map((b, i) => {
              const f = b.flightId
              const u = b.userId
              return (
                <div key={b._id}
                  className={`flex flex-col lg:grid lg:grid-cols-[2fr_1.5fr_1.2fr_0.8fr_0.8fr_160px]
                    gap-3 lg:gap-4 px-6 py-4 transition
                    ${i !== 0 ? 'border-t border-gray-100' : ''}
                    ${b.status === 'pending' ? 'hover:bg-amber-50/30' : 'hover:bg-gray-50'}`}
                >
                  {/* Passenger + Item */}
                  <div
                    className="flex items-center gap-3 cursor-pointer"
                    onClick={() => setDetail(b)}
                  >
                    <Avatar name={u?.name} />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-gray-800 truncate">{u?.name}</div>
                      <div className="text-xs text-gray-400 flex items-center gap-1">
                        <span>{CAT_ICON[b.category]}</span>
                        <span className="truncate">{CAT_LABEL[b.category]}</span>
                      </div>
                    </div>
                  </div>

                  {/* Flight */}
                  <div className="flex items-center gap-1 text-sm text-gray-700 lg:self-center"
                    onClick={() => setDetail(b)}>
                    <span className="font-medium">{f?.from}</span>
                    <span className="text-gray-300 mx-1">→</span>
                    <span className="font-medium">{f?.to}</span>
                    <span className="text-gray-400 text-xs ml-1">· {f?.code}</span>
                  </div>

                  {/* Submitted */}
                  <div className="text-sm text-gray-500 lg:self-center" onClick={() => setDetail(b)}>
                    <div>{fmtD(b.createdAt)}</div>
                    <div className="text-xs text-gray-400">{fmtT(b.createdAt)}</div>
                  </div>

                  {/* Weight */}
                  <div className="text-sm text-gray-700 lg:self-center" onClick={() => setDetail(b)}>
                    {b.weight} kg
                  </div>

                  {/* Amount */}
                  <div className="text-sm font-semibold text-gray-800 lg:self-center" onClick={() => setDetail(b)}>
                    {fmt(b.price)}
                  </div>

                  {/* Action */}
                  <div className="flex items-center gap-2 lg:self-center">
                    {b.status === 'pending' ? (
                      <>
                        <button
                          onClick={() => setModal({ booking: b, action: 'rejected' })}
                          className="flex-1 lg:flex-none bg-red-50 text-red-700 border border-red-200 text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-red-100 transition"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => setModal({ booking: b, action: 'approved' })}
                          className="flex-1 lg:flex-none bg-green-600 text-white text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-green-700 transition"
                        >
                          Approve
                        </button>
                      </>
                    ) : (
                      <StatusBadge status={b.status} />
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* ── Hazardous items notice ───────────────────────────────────── */}
        {bookings.some(b => b.category === 'hazardous' && b.status === 'pending') && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 flex gap-3 items-start">
            <span className="text-xl">⚠️</span>
            <div>
              <p className="text-sm font-medium text-amber-800">Hazardous goods require special review</p>
              <p className="text-xs text-amber-700 mt-0.5">
                Verify IATA certification documents before approving any hazardous item bookings.
              </p>
            </div>
          </div>
        )}

      </div>

      {/* ── Side detail panel ───────────────────────────────────────────── */}
      <DetailPanel
        booking={detail}
        onAction={(b, a) => { setDetail(null); setModal({ booking: b, action: a }) }}
        onClose={() => setDetail(null)}
      />

      {/* ── Approve / Reject modal ──────────────────────────────────────── */}
      <ActionModal
        booking={modal.booking}
        action={modal.action}
        loading={actLoading}
        onConfirm={handleConfirm}
        onClose={() => setModal({ booking: null, action: null })}
      />
    </div>
  )
}