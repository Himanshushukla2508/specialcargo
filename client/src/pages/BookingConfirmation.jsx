import { useLocation, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'

const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN')

export default function BookingConfirmation() {
  const { state }  = useLocation()
  const navigate   = useNavigate()
  const booking    = state?.booking

  // If someone lands here directly without a booking, redirect
  useEffect(() => {
    if (!booking) navigate('/declare', { replace: true })
  }, [booking, navigate])

  if (!booking) return null

  const {
    _id, flightId, category, weight,
    dimensions, description, price, status, createdAt,
  } = booking

  const categoryLabels = {
    sports: 'Sports kit', instrument: 'Instrument', animal: 'Live animal',
    oversized: 'Oversized baggage', medical: 'Medical equipment',
    artwork: 'Fragile artwork', cycle: 'Cycle / board', hazardous: 'Hazardous goods',
  }

  const rows = [
    ['Booking ID',   _id],
    ['Flight',       `${flightId?.from} → ${flightId?.to} · ${flightId?.code}`],
    ['Date',         new Date(flightId?.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })],
    ['Item type',    categoryLabels[category] ?? category],
    ['Weight',       `${weight} kg`],
    ['Dimensions',   `${dimensions?.length} × ${dimensions?.breadth} × ${dimensions?.height} cm`],
    ['Description',  description],
    ['Payment',      'Mock paid ✓'],
    ['Status',       status],
    ['Booked on',    new Date(createdAt).toLocaleString('en-IN')],
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">

          {/* Green success header */}
          <div className="bg-[#0a3d8f] px-8 pt-8 pb-6 text-white text-center">
            <div className="w-14 h-14 bg-green-400 rounded-full flex items-center justify-center mx-auto mb-3 text-3xl">
              ✓
            </div>
            <h1 className="text-xl font-semibold">Booking confirmed!</h1>
            <p className="text-blue-200 text-sm mt-1">
              Your special item request is pending staff approval.
            </p>
          </div>

          {/* Details */}
          <div className="px-8 py-6 space-y-3">
            {rows.map(([label, value]) => (
              <div key={label} className="flex justify-between text-sm border-b border-gray-50 pb-2 last:border-none">
                <span className="text-gray-400 shrink-0">{label}</span>
                <span className={`text-right font-medium max-w-[60%]
                  ${label === 'Status'
                    ? 'text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full text-xs'
                    : 'text-gray-800'}`}>
                  {value}
                </span>
              </div>
            ))}

            {/* Total */}
            <div className="bg-[#e6f1fb] rounded-xl p-4 flex justify-between items-center">
              <span className="text-sm font-medium text-[#0a3d8f]">Total charged</span>
              <span className="text-xl font-semibold text-[#0a3d8f]">{fmt(price)}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="px-8 pb-8 space-y-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full bg-[#0a3d8f] text-white font-medium py-2.5 rounded-lg hover:bg-[#0d4aad] transition"
            >
              View my bookings
            </button>
            <button
              onClick={() => navigate('/declare')}
              className="w-full border border-gray-200 text-gray-600 font-medium py-2.5 rounded-lg hover:bg-gray-50 transition"
            >
              Book another item
            </button>
          </div>

        </div>

        {/* Info note */}
        <p className="text-center text-xs text-gray-400 mt-4">
          You'll receive an email notification once staff reviews your request.
        </p>
      </div>
    </div>
  )
}