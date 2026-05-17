import { useState, useEffect } from 'react'
import { useNavigate }         from 'react-router-dom'
import api                     from '../services/api'
import { useAuth }             from '../context/AuthContext'

// ── Constants ─────────────────────────────────────────────────────────────────
const STATUS_CFG = {
  pending:  { label: 'Pending',  bg: 'bg-amber-50',  text: 'text-amber-700',  dot: 'bg-amber-400'  },
  approved: { label: 'Approved', bg: 'bg-green-50',  text: 'text-green-700',  dot: 'bg-green-500'  },
  rejected: { label: 'Rejected', bg: 'bg-red-50',    text: 'text-red-700',    dot: 'bg-red-400'    },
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

// ── Mock data (used when API is not ready) ────────────────────────────────────
const MOCK_BOOKINGS = [
  {
    _id: 'BK001', category: 'sports', status: 'pending',
    weight: 12, price: 1760, description: 'Cricket kit bag with pads and helmet',
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    flightId: { code: 'AI 101', from: 'DEL', to: 'BOM', date: new Date(Date.now() + 2 * 86400000).toISOString() },
  },
  {
    _id: 'BK002', category: 'instrument', status: 'approved',
    weight: 5, price: 1700, description: 'Acoustic guitar in hard case',
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    flightId: { code: 'AI 202', from: 'BLR', to: 'DEL', date: new Date(Date.now() - 3 * 86400000).toISOString() },
    staffNote: 'Hard case verified. Cleared for boarding.',
  },
  {
    _id: 'BK003', category: 'animal', status: 'approved',
    weight: 8, price: 3100, description: 'Labrador retriever with IATA-approved crate',
    createdAt: new Date(Date.now() - 12 * 86400000).toISOString(),
    flightId: { code: 'AI 305', from: 'BOM', to: 'BLR', date: new Date(Date.now() - 10 * 86400000).toISOString() },
    staffNote: 'Vet certificate received. All good.',
  },
  {
    _id: 'BK004', category: 'oversized', status: 'rejected',
    weight: 20, price: 2200, description: 'Golf bag with clubs',
    createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
    flightId: { code: 'AI 410', from: 'HYD', to: 'CCU', date: new Date(Date.now() - 18 * 86400000).toISOString() },
    staffNote: 'Item exceeds maximum allowed dimensions for this route.',
  },
]

const MOCK_NOTIFS = [
  { _id: 'n1', message: 'Your Sports kit booking (BK001) is under review.', type: 'info',    createdAt: new Date(Date.now() - 1 * 3600000).toISOString(),  read: false },
  { _id: 'n2', message: 'Guitar booking (BK002) has been approved!',         type: 'success', createdAt: new Date(Date.now() - 5 * 86400000).toISOString(), read: false },
  { _id: 'n3', message: 'Oversized baggage (BK004) was rejected. Tap to see reason.', type: 'error', createdAt: new Date(Date.now() - 20 * 86400000).toISOString(), read: true },
]

// ── Sub-components ────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const cfg = STATUS_CFG[status] ?? STATUS_CFG.pending
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.bg} ${cfg.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  )
}

function MetricCard({ value, label, sub, color = 'text-[#0a3d8f]' }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm">
      <div className={`text-2xl font-semibold ${color}`}>{value}</div>
      <div className="text-sm text-gray-600 mt-0.5">{label}</div>
      {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
    </div>
  )
}

function NotifIcon({ type }) {
  const map = { info: '🔔', success: '✅', error: '❌', warning: '⚠️' }
  return <span className="text-lg">{map[type] ?? '🔔'}</span>
}

// ── Booking detail modal ──────────────────────────────────────────────────────
function BookingModal({ booking, onClose }) {
  if (!booking) return null
  const { flightId: f } = booking
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: 'rgba(0,0,0,0.35)' }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-lg w-full max-w-md p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xl leading-none"
        >×</button>

        <div className="flex items-center gap-3 mb-5">
          <span className="text-3xl">{CAT_ICON[booking.category]}</span>
          <div>
            <h2 className="text-base font-semibold text-gray-800">{CAT_LABEL[booking.category]}</h2>
            <p className="text-xs text-gray-400">Booking #{booking._id}</p>
          </div>
          <div className="ml-auto"><StatusBadge status={booking.status} /></div>
        </div>

        <div className="space-y-2 text-sm border-t border-gray-100 pt-4">
          {[
            ['Flight',       `${f?.from} → ${f?.to} · ${f?.code}`],
            ['Flight date',  fmtD(f?.date)],
            ['Weight',       `${booking.weight} kg`],
            ['Description',  booking.description],
            ['Amount paid',  fmt(booking.price)],
            ['Booked on',    fmtD(booking.createdAt)],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between">
              <span className="text-gray-400">{k}</span>
              <span className="text-gray-800 font-medium text-right max-w-[55%]">{v}</span>
            </div>
          ))}
        </div>

        {booking.staffNote && (
          <div className={`mt-4 rounded-xl px-4 py-3 text-sm
            ${booking.status === 'approved' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
            <span className="font-medium">Staff note: </span>{booking.staffNote}
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-5 w-full border border-gray-200 text-gray-600 text-sm py-2 rounded-lg hover:bg-gray-50 transition"
        >
          Close
        </button>
      </div>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function PassengerDashboard() {
  const { user }    = useAuth()
  const navigate    = useNavigate()

  const [bookings,   setBookings]   = useState([])
  const [notifs,     setNotifs]     = useState([])
  const [loading,    setLoading]    = useState(true)
  const [selected,   setSelected]   = useState(null)   // booking in modal
  const [tab,        setTab]        = useState('all')   // all | pending | approved | rejected
  const [notifOpen,  setNotifOpen]  = useState(false)
  const [search,     setSearch]     = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [bRes, nRes] = await Promise.all([
          api.get('/bookings/my'),
          api.get('/notifications'),
        ])
        setBookings(bRes.data)
        setNotifs(nRes.data)
      } catch {
        // Fallback to mock data while API is not ready
        setBookings(MOCK_BOOKINGS)
        setNotifs(MOCK_NOTIFS)
      }
      setLoading(false)
    }
    load()
  }, [])

  const markAllRead = async () => {
    setNotifs((n) => n.map((x) => ({ ...x, read: true })))
    try { await api.patch('/notifications/read-all') } catch {}
  }

  // ── Derived stats ─────────────────────────────────────────────────────────
  const total    = bookings.length
  const approved = bookings.filter((b) => b.status === 'approved').length
  const pending  = bookings.filter((b) => b.status === 'pending').length
  const rejected = bookings.filter((b) => b.status === 'rejected').length
  const spent    = bookings.filter((b) => b.status !== 'rejected').reduce((s, b) => s + b.price, 0)
  const unread   = notifs.filter((n) => !n.read).length

  // ── Filtered + searched bookings ──────────────────────────────────────────
  const visible = bookings.filter((b) => {
    const matchTab = tab === 'all' || b.status === tab
    const q        = search.toLowerCase()
    const matchSrc = !q
      || CAT_LABEL[b.category]?.toLowerCase().includes(q)
      || b.flightId?.code?.toLowerCase().includes(q)
      || b.flightId?.from?.toLowerCase().includes(q)
      || b.flightId?.to?.toLowerCase().includes(q)
      || b.description?.toLowerCase().includes(q)
    return matchTab && matchSrc
  })

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Top bar ─────────────────────────────────────────────────────── */}
      <div className="bg-[#0a3d8f] text-white">
        <div className="max-w-5xl mx-auto px-6 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold">My bookings</h1>
            <p className="text-blue-200 text-sm mt-0.5">
              Welcome back, {user?.name ?? 'Passenger'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* Notification bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg px-3 py-2 text-white transition flex items-center gap-2 text-sm"
              >
                🔔
                {unread > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-semibold">
                    {unread}
                  </span>
                )}
              </button>

              {/* Notification dropdown */}
              {notifOpen && (
                <div className="absolute right-0 top-11 w-80 bg-white border border-gray-100 rounded-xl shadow-lg z-40 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                    <span className="text-sm font-medium text-gray-800">Notifications</span>
                    {unread > 0 && (
                      <button onClick={markAllRead} className="text-xs text-[#0a3d8f] hover:underline">
                        Mark all read
                      </button>
                    )}
                  </div>
                  {notifs.length === 0 ? (
                    <div className="px-4 py-6 text-center text-sm text-gray-400">No notifications yet</div>
                  ) : (
                    notifs.map((n) => (
                      <div
                        key={n._id}
                        className={`flex gap-3 px-4 py-3 border-b border-gray-50 last:border-none text-sm
                          ${n.read ? 'bg-white' : 'bg-blue-50/60'}`}
                      >
                        <NotifIcon type={n.type} />
                        <div className="flex-1">
                          <p className={`text-sm leading-snug ${n.read ? 'text-gray-600' : 'text-gray-800 font-medium'}`}>
                            {n.message}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {fmtD(n.createdAt)}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => navigate('/declare')}
              className="bg-white text-[#0a3d8f] font-medium text-sm px-4 py-2 rounded-lg hover:bg-blue-50 transition"
            >
              + New booking
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">

        {/* ── Metric cards ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <MetricCard value={total}        label="Total bookings"  />
          <MetricCard value={approved}     label="Approved"        color="text-green-600" />
          <MetricCard value={pending}      label="Pending"         color="text-amber-600" />
          <MetricCard value={rejected}     label="Rejected"        color="text-red-500"   />
          <MetricCard value={fmt(spent)}   label="Total spent"     sub="excl. rejected"   />
        </div>

        {/* ── Filters + search ─────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          {/* Tab filters */}
          <div className="flex gap-1 bg-white border border-gray-100 rounded-xl p-1 shadow-sm">
            {['all', 'pending', 'approved', 'rejected'].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition
                  ${tab === t
                    ? 'bg-[#0a3d8f] text-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-800'}`}
              >
                {t}
                <span className={`ml-1.5 text-xs ${tab === t ? 'text-blue-200' : 'text-gray-400'}`}>
                  {t === 'all' ? total : bookings.filter(b => b.status === t).length}
                </span>
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full sm:w-64">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by item, flight…"
              className="w-full pl-8 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d8f]/30 focus:border-[#0a3d8f] bg-white transition"
            />
          </div>
        </div>

        {/* ── Bookings list ─────────────────────────────────────────────── */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">

          {/* Table header — desktop */}
          <div className="hidden md:grid grid-cols-[2fr_1.2fr_1fr_1fr_80px] gap-4 px-6 py-3
                          bg-gray-50 border-b border-gray-100 text-xs font-medium text-gray-400 uppercase tracking-wide">
            <span>Item</span>
            <span>Flight</span>
            <span>Date</span>
            <span>Amount</span>
            <span>Status</span>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-16">
              <div className="w-8 h-8 border-4 border-[#0a3d8f] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : visible.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-4xl mb-3">📭</div>
              <p className="text-sm">
                {search ? 'No bookings match your search.' : 'No bookings in this category yet.'}
              </p>
              {!search && (
                <button
                  onClick={() => navigate('/declare')}
                  className="mt-4 bg-[#0a3d8f] text-white text-sm px-6 py-2 rounded-lg hover:bg-[#0d4aad] transition"
                >
                  Book your first special item
                </button>
              )}
            </div>
          ) : (
            visible.map((b, i) => {
              const f = b.flightId
              return (
                <div
                  key={b._id}
                  onClick={() => setSelected(b)}
                  className={`flex flex-col md:grid md:grid-cols-[2fr_1.2fr_1fr_1fr_80px] gap-3 md:gap-4
                    px-6 py-4 cursor-pointer hover:bg-gray-50 transition
                    ${i !== 0 ? 'border-t border-gray-100' : ''}`}
                >
                  {/* Item */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#e6f1fb] rounded-xl flex items-center justify-center text-xl shrink-0">
                      {CAT_ICON[b.category]}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-800">{CAT_LABEL[b.category]}</div>
                      <div className="text-xs text-gray-400 truncate max-w-[180px]">{b.description}</div>
                    </div>
                  </div>

                  {/* Flight */}
                  <div className="flex items-center gap-1 text-sm text-gray-700 md:self-center">
                    <span className="font-medium">{f?.from}</span>
                    <span className="text-gray-300 mx-1">→</span>
                    <span className="font-medium">{f?.to}</span>
                    <span className="text-gray-400 text-xs ml-1 hidden lg:inline">· {f?.code}</span>
                  </div>

                  {/* Date */}
                  <div className="text-sm text-gray-500 md:self-center">
                    {fmtD(b.createdAt)}
                  </div>

                  {/* Amount */}
                  <div className="text-sm font-semibold text-gray-800 md:self-center">
                    {fmt(b.price)}
                  </div>

                  {/* Status */}
                  <div className="md:self-center">
                    <StatusBadge status={b.status} />
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* ── Upcoming vs Past summary ──────────────────────────────────── */}
        {!loading && bookings.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Upcoming */}
            <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Upcoming flights</h3>
              {bookings
                .filter((b) => new Date(b.flightId?.date) >= new Date() && b.status !== 'rejected')
                .slice(0, 3)
                .map((b) => (
                  <div key={b._id} onClick={() => setSelected(b)}
                    className="flex items-center gap-3 py-2.5 border-b border-gray-50 last:border-none cursor-pointer hover:bg-gray-50 rounded-lg px-2 -mx-2 transition">
                    <span className="text-lg">{CAT_ICON[b.category]}</span>
                    <div className="flex-1">
                      <div className="text-sm text-gray-700">{b.flightId?.from} → {b.flightId?.to}</div>
                      <div className="text-xs text-gray-400">{fmtD(b.flightId?.date)}</div>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                ))}
              {bookings.filter((b) => new Date(b.flightId?.date) >= new Date() && b.status !== 'rejected').length === 0 && (
                <p className="text-sm text-gray-400">No upcoming flights.</p>
              )}
            </div>

            {/* Recent activity */}
            <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Recent activity</h3>
              {notifs.slice(0, 4).map((n) => (
                <div key={n._id} className={`flex gap-2.5 py-2.5 border-b border-gray-50 last:border-none ${!n.read ? 'opacity-100' : 'opacity-60'}`}>
                  <NotifIcon type={n.type} />
                  <div>
                    <p className="text-xs text-gray-700 leading-snug">{n.message}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{fmtD(n.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Booking detail modal ────────────────────────────────────────── */}
      <BookingModal booking={selected} onClose={() => setSelected(null)} />
    </div>
  )
}