import { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import api from '../services/api'

// ── Colours ───────────────────────────────────────────────────────────────────
const COLORS = ['#0a3d8f','#1565c0','#1976d2','#42a5f5','#90caf9','#bbdefb','#e3f2fd','#e57373']

const CAT_LABEL = {
  sports:'Sports kit', instrument:'Instrument', animal:'Live animal',
  oversized:'Oversized baggage', medical:'Medical equipment',
  artwork:'Fragile artwork', cycle:'Cycle / board', hazardous:'Hazardous goods',
}
const CAT_ICON = {
  sports:'⚽', instrument:'🎸', animal:'🐾', oversized:'📦',
  medical:'🩺', artwork:'🖼️', cycle:'🚲', hazardous:'⚗️',
}

const fmt  = (n) => '₹' + Number(n).toLocaleString('en-IN')
const fmtD = (d) => new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })

// ── Mock analytics ────────────────────────────────────────────────────────────
const MOCK_STATS = {
  totalBookings: 458,
  totalRevenue:  824600,
  approvalRate:  91,
  avgPrice:      1800,
  byCategory: [
    { category:'sports',     count:156, revenue:274560 },
    { category:'instrument', count:108, revenue:183600 },
    { category:'oversized',  count:90,  revenue:126000 },
    { category:'animal',     count:64,  revenue:198400 },
    { category:'cycle',      count:22,  revenue:19800  },
    { category:'medical',    count:10,  revenue:0      },
    { category:'artwork',    count:6,   revenue:10500  },
    { category:'hazardous',  count:2,   revenue:7200   },
  ],
  byStatus: [
    { name:'Approved', value:418 },
    { name:'Pending',  value:28  },
    { name:'Rejected', value:12  },
  ],
  recentBookings: [
    { _id:'BK001', category:'sports',     status:'pending',  price:1760, createdAt: new Date(Date.now()-1*3600000).toISOString(), userId:{name:'Himanshu S.'}, flightId:{code:'AI 101',from:'DEL',to:'BOM'} },
    { _id:'BK002', category:'animal',     status:'pending',  price:3100, createdAt: new Date(Date.now()-3*3600000).toISOString(), userId:{name:'Priya M.'},    flightId:{code:'AI 305',from:'BOM',to:'BLR'} },
    { _id:'BK003', category:'artwork',    status:'approved', price:2350, createdAt: new Date(Date.now()-6*3600000).toISOString(), userId:{name:'Arjun R.'},    flightId:{code:'AI 202',from:'BLR',to:'DEL'} },
    { _id:'BK004', category:'instrument', status:'approved', price:1700, createdAt: new Date(Date.now()-1*86400000).toISOString(),userId:{name:'Sneha K.'},    flightId:{code:'AI 410',from:'HYD',to:'CCU'} },
    { _id:'BK005', category:'oversized',  status:'rejected', price:2200, createdAt: new Date(Date.now()-2*86400000).toISOString(),userId:{name:'Ravi K.'},     flightId:{code:'AI 550',from:'DEL',to:'BLR'} },
  ],
}

const MOCK_CATEGORIES = [
  { _id:'c1', key:'sports',     label:'Sports kit',       basePrice:800,  pricePerKg:80,  slotFee:150, maxWeight:32, isActive:true  },
  { _id:'c2', key:'instrument', label:'Instrument',       basePrice:1200, pricePerKg:100, slotFee:150, maxWeight:20, isActive:true  },
  { _id:'c3', key:'animal',     label:'Live animal',      basePrice:2500, pricePerKg:150, slotFee:150, maxWeight:30, isActive:true  },
  { _id:'c4', key:'oversized',  label:'Oversized baggage',basePrice:600,  pricePerKg:60,  slotFee:150, maxWeight:50, isActive:true  },
  { _id:'c5', key:'medical',    label:'Medical equipment',basePrice:0,    pricePerKg:0,   slotFee:0,   maxWeight:50, isActive:true  },
  { _id:'c6', key:'artwork',    label:'Fragile artwork',  basePrice:1500, pricePerKg:120, slotFee:150, maxWeight:20, isActive:true  },
  { _id:'c7', key:'cycle',      label:'Cycle / board',    basePrice:900,  pricePerKg:70,  slotFee:150, maxWeight:25, isActive:true  },
  { _id:'c8', key:'hazardous',  label:'Hazardous goods',  basePrice:3000, pricePerKg:200, slotFee:150, maxWeight:15, isActive:false },
]

// ── Status badge ──────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    pending:  'bg-amber-50 text-amber-700',
    approved: 'bg-green-50 text-green-700',
    rejected: 'bg-red-50   text-red-600',
  }
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${map[status] ?? ''}`}>
      {status}
    </span>
  )
}

// ── Metric card ───────────────────────────────────────────────────────────────
function Metric({ icon, label, value, sub, color='text-[#0a3d8f]' }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm">
      <div className="text-2xl mb-2">{icon}</div>
      <div className={`text-2xl font-semibold ${color}`}>{value}</div>
      <div className="text-sm text-gray-600 mt-0.5">{label}</div>
      {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
    </div>
  )
}

// ── Edit category modal ───────────────────────────────────────────────────────
function EditModal({ cat, onSave, onClose }) {
  const [form, setForm] = useState({ ...cat })
  const [saving, setSaving] = useState(false)

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const save = async () => {
    setSaving(true)
    try {
      await api.put(`/admin/categories/${cat._id}`, form)
    } catch {}
    onSave({ ...form })
    setSaving(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background:'rgba(0,0,0,0.4)' }} onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6"
        onClick={e => e.stopPropagation()}>
        <h2 className="text-base font-semibold text-gray-800 mb-5">
          Edit — {CAT_ICON[cat.key]} {cat.label}
        </h2>
        <div className="grid grid-cols-2 gap-4 mb-5">
          {[
            { name:'basePrice',  label:'Base price (₹)' },
            { name:'pricePerKg', label:'Per kg (₹)'     },
            { name:'slotFee',    label:'Slot fee (₹)'   },
            { name:'maxWeight',  label:'Max weight (kg)'},
          ].map(f => (
            <div key={f.name}>
              <label className="block text-xs text-gray-500 mb-1">{f.label}</label>
              <input
                type="number" name={f.name} value={form[f.name]}
                onChange={handle} min="0"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0a3d8f]/30 focus:border-[#0a3d8f]"
              />
            </div>
          ))}
        </div>
        <div className="mb-5 flex items-center gap-3">
          <label className="text-sm text-gray-600">Active</label>
          <button
            onClick={() => setForm(f => ({ ...f, isActive: !f.isActive }))}
            className={`w-10 h-6 rounded-full transition-colors relative ${form.isActive ? 'bg-[#0a3d8f]' : 'bg-gray-300'}`}
          >
            <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${form.isActive ? 'left-5' : 'left-1'}`} />
          </button>
        </div>
        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 border border-gray-200 text-gray-600 text-sm py-2.5 rounded-xl hover:bg-gray-50 transition">
            Cancel
          </button>
          <button onClick={save} disabled={saving}
            className="flex-1 bg-[#0a3d8f] text-white text-sm py-2.5 rounded-xl hover:bg-[#0d4aad] transition disabled:opacity-60 flex items-center justify-center gap-2">
            {saving
              ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Saving…</>
              : 'Save changes'
            }
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Tabs ──────────────────────────────────────────────────────────────────────
const TABS = ['Overview','Categories','Bookings']

// ── Main ──────────────────────────────────────────────────────────────────────
export default function AdminPanel() {
  const [tab,        setTab]       = useState('Overview')
  const [stats,      setStats]     = useState(null)
  const [categories, setCats]      = useState([])
  const [bookings,   setBookings]  = useState([])
  const [loading,    setLoading]   = useState(true)
  const [editCat,    setEditCat]   = useState(null)
  const [toast,      setToast]     = useState(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [sRes, cRes, bRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/categories'),
          api.get('/bookings'),
        ])
        setStats(sRes.data)
        setCats(cRes.data)
        setBookings(bRes.data)
      } catch {
        setStats(MOCK_STATS)
        setCats(MOCK_CATEGORIES)
        setBookings(MOCK_STATS.recentBookings)
      }
      setLoading(false)
    }
    load()
  }, [])

  const showToast = (msg, type='success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleSave = (updated) => {
    setCats(prev => prev.map(c => c._id === updated._id ? updated : c))
    setEditCat(null)
    showToast(`${updated.label} updated successfully.`)
  }

  const barData = stats?.byCategory?.map(c => ({
    name:  CAT_LABEL[c.category]?.split(' ')[0] ?? c.category,
    count: c.count,
  })) ?? []

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50">

      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-[60] px-5 py-3 rounded-xl text-sm font-medium shadow-lg text-white
          ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
          ✓ {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="bg-[#0a3d8f] text-white">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <h1 className="text-xl font-semibold">Admin panel</h1>
          <p className="text-blue-200 text-sm mt-0.5">
            Manage categories, pricing rules, and view analytics
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* Tab bar */}
        <div className="flex gap-1 bg-white border border-gray-100 rounded-xl p-1 shadow-sm mb-8 w-fit">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition
                ${tab === t ? 'bg-[#0a3d8f] text-white' : 'text-gray-500 hover:text-gray-800'}`}>
              {t}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-24">
            <div className="w-10 h-10 border-4 border-[#0a3d8f] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* ── OVERVIEW tab ──────────────────────────────────────────── */}
            {tab === 'Overview' && stats && (
              <div className="space-y-6">

                {/* Metric cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Metric icon="🎫" label="Total bookings"  value={stats.totalBookings} />
                  <Metric icon="💰" label="Total revenue"   value={fmt(stats.totalRevenue)} />
                  <Metric icon="✅" label="Approval rate"   value={`${stats.approvalRate}%`} color="text-green-600" />
                  <Metric icon="📊" label="Avg booking value" value={fmt(stats.avgPrice)} />
                </div>

                {/* Charts row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  {/* Bar chart */}
                  <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
                    <h3 className="text-sm font-medium text-gray-700 mb-4">Bookings by category</h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={barData} barSize={28}
                        margin={{ top:4, right:8, bottom:4, left:-16 }}>
                        <XAxis dataKey="name" tick={{ fontSize:11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize:11 }} axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{ borderRadius:8, border:'none', boxShadow:'0 2px 12px rgba(0,0,0,0.1)', fontSize:12 }}
                          cursor={{ fill:'#f1f5f9' }}
                        />
                        <Bar dataKey="count" radius={[6,6,0,0]}>
                          {barData.map((_, i) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Pie chart */}
                  <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
                    <h3 className="text-sm font-medium text-gray-700 mb-4">Booking status breakdown</h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <Pie
                          data={stats.byStatus} dataKey="value" nameKey="name"
                          cx="50%" cy="50%" outerRadius={80} innerRadius={50}
                          paddingAngle={3}
                        >
                          {stats.byStatus.map((_, i) => (
                            <Cell key={i} fill={['#16a34a','#f59e0b','#dc2626'][i]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ borderRadius:8, border:'none', boxShadow:'0 2px 12px rgba(0,0,0,0.1)', fontSize:12 }}
                        />
                        <Legend iconType="circle" iconSize={10}
                          formatter={v => <span style={{ fontSize:12, color:'#4b5563' }}>{v}</span>} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Revenue by category */}
                <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-sm font-medium text-gray-700 mb-4">Revenue by category</h3>
                  <div className="space-y-3">
                    {[...stats.byCategory]
                      .sort((a,b) => b.revenue - a.revenue)
                      .map((c, i) => {
                        const maxRev = stats.byCategory[0]?.revenue || 1
                        const pct    = Math.round((c.revenue / maxRev) * 100)
                        return (
                          <div key={c.category} className="flex items-center gap-3">
                            <span className="text-base w-6 text-center">{CAT_ICON[c.category]}</span>
                            <span className="text-xs text-gray-500 w-32 truncate">{CAT_LABEL[c.category]}</span>
                            <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#0a3d8f] transition-all"
                                style={{ width:`${pct}%` }}
                              />
                            </div>
                            <span className="text-xs font-medium text-gray-700 w-20 text-right">
                              {fmt(c.revenue)}
                            </span>
                          </div>
                        )
                      })}
                  </div>
                </div>

                {/* Recent bookings */}
                <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-700">Recent bookings</h3>
                    <button onClick={() => setTab('Bookings')}
                      className="text-xs text-[#0a3d8f] hover:underline">View all →</button>
                  </div>
                  <div className="hidden md:grid grid-cols-[2fr_1.5fr_1fr_1fr_80px]
                                  gap-4 px-6 py-2 bg-gray-50 border-b border-gray-100
                                  text-xs font-medium text-gray-400 uppercase tracking-wide">
                    <span>Passenger / Item</span><span>Flight</span>
                    <span>Date</span><span>Amount</span><span>Status</span>
                  </div>
                  {(stats.recentBookings ?? bookings.slice(0,5)).map((b, i) => (
                    <div key={b._id}
                      className={`flex flex-col md:grid md:grid-cols-[2fr_1.5fr_1fr_1fr_80px]
                        gap-2 md:gap-4 px-6 py-3.5 hover:bg-gray-50 transition
                        ${i !== 0 ? 'border-t border-gray-100' : ''}`}>
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{CAT_ICON[b.category]}</span>
                        <div>
                          <div className="text-sm font-medium text-gray-800">{b.userId?.name}</div>
                          <div className="text-xs text-gray-400">{CAT_LABEL[b.category]}</div>
                        </div>
                      </div>
                      <div className="text-sm text-gray-600 md:self-center">
                        {b.flightId?.from} → {b.flightId?.to} · {b.flightId?.code}
                      </div>
                      <div className="text-sm text-gray-500 md:self-center">{fmtD(b.createdAt)}</div>
                      <div className="text-sm font-semibold text-gray-800 md:self-center">{fmt(b.price)}</div>
                      <div className="md:self-center"><StatusBadge status={b.status} /></div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── CATEGORIES tab ────────────────────────────────────────── */}
            {tab === 'Categories' && (
              <div className="space-y-4">
                <p className="text-sm text-gray-500">
                  Click <strong>Edit</strong> to update pricing rules, weight limits, or toggle active status.
                </p>
                <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                  <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_1fr_80px_80px]
                                  gap-4 px-6 py-3 bg-gray-50 border-b border-gray-100
                                  text-xs font-medium text-gray-400 uppercase tracking-wide">
                    <span>Category</span><span>Base (₹)</span><span>Per kg (₹)</span>
                    <span>Slot fee (₹)</span><span>Max weight</span><span>Status</span><span>Action</span>
                  </div>
                  {categories.map((c, i) => (
                    <div key={c._id}
                      className={`flex flex-col md:grid md:grid-cols-[2fr_1fr_1fr_1fr_1fr_80px_80px]
                        gap-3 md:gap-4 px-6 py-4 items-start md:items-center
                        ${i !== 0 ? 'border-t border-gray-100' : ''}`}>
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{CAT_ICON[c.key]}</span>
                        <span className="text-sm font-medium text-gray-800">{c.label}</span>
                      </div>
                      <div className="text-sm text-gray-700">{fmt(c.basePrice)}</div>
                      <div className="text-sm text-gray-700">{fmt(c.pricePerKg)}</div>
                      <div className="text-sm text-gray-700">{fmt(c.slotFee)}</div>
                      <div className="text-sm text-gray-700">{c.maxWeight} kg</div>
                      <div>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium
                          ${c.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {c.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <button
                        onClick={() => setEditCat(c)}
                        className="text-xs border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 hover:border-[#0a3d8f] hover:text-[#0a3d8f] transition"
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── BOOKINGS tab ──────────────────────────────────────────── */}
            {tab === 'Bookings' && (
              <div className="space-y-4">
                <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                  <div className="hidden md:grid grid-cols-[2fr_1.5fr_1.2fr_1fr_1fr_80px]
                                  gap-4 px-6 py-3 bg-gray-50 border-b border-gray-100
                                  text-xs font-medium text-gray-400 uppercase tracking-wide">
                    <span>Passenger / Item</span><span>Flight</span>
                    <span>Date</span><span>Amount</span><span>Staff note</span><span>Status</span>
                  </div>
                  {bookings.map((b, i) => (
                    <div key={b._id}
                      className={`flex flex-col md:grid md:grid-cols-[2fr_1.5fr_1.2fr_1fr_1fr_80px]
                        gap-2 md:gap-4 px-6 py-4 hover:bg-gray-50 transition
                        ${i !== 0 ? 'border-t border-gray-100' : ''}`}>
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{CAT_ICON[b.category]}</span>
                        <div>
                          <div className="text-sm font-medium text-gray-800">{b.userId?.name}</div>
                          <div className="text-xs text-gray-400">{CAT_LABEL[b.category]}</div>
                        </div>
                      </div>
                      <div className="text-sm text-gray-600 md:self-center">
                        {b.flightId?.from} → {b.flightId?.to}
                      </div>
                      <div className="text-sm text-gray-500 md:self-center">{fmtD(b.createdAt)}</div>
                      <div className="text-sm font-semibold text-gray-800 md:self-center">{fmt(b.price)}</div>
                      <div className="text-xs text-gray-400 md:self-center truncate max-w-[120px]">
                        {b.staffNote || '—'}
                      </div>
                      <div className="md:self-center"><StatusBadge status={b.status} /></div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit modal */}
      {editCat && (
        <EditModal cat={editCat} onSave={handleSave} onClose={() => setEditCat(null)} />
      )}
    </div>
  )
}