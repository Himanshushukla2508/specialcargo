import { useNavigate } from 'react-router-dom'

const categories = [
  { icon: '⚽', name: 'Sports kit',        price: 'From ₹800',  desc: 'Bats, rackets, gear bags' },
  { icon: '🎸', name: 'Instruments',       price: 'From ₹1,200',desc: 'Guitars, violins, flutes' },
  { icon: '🐾', name: 'Live animals',      price: 'From ₹2,500',desc: 'Pets on select routes' },
  { icon: '📦', name: 'Oversized baggage', price: 'From ₹600',  desc: 'Items over standard size' },
  { icon: '🩺', name: 'Medical equipment', price: 'From ₹0',    desc: 'Wheelchairs, CPAP devices' },
  { icon: '🖼️', name: 'Fragile artwork',   price: 'From ₹1,500',desc: 'Canvas, sculptures' },
  { icon: '🚲', name: 'Cycles & boards',   price: 'From ₹900',  desc: 'Bikes, surfboards, skis' },
  { icon: '⚗️', name: 'Hazardous goods',   price: 'Special approval', desc: 'Subject to review' },
]

const stats = [
  { value: '12,400+', label: 'Items pre-booked' },
  { value: '98.2%',   label: 'Acceptance rate'  },
  { value: '40+',     label: 'Routes covered'   },
  { value: '3 hrs',   label: 'Avg. approval time'},
]

const steps = [
  { num: '01', title: 'Declare your item',    desc: 'Fill in type, weight & dimensions during booking.' },
  { num: '02', title: 'See instant pricing',  desc: 'Live calculator shows exact charges before you pay.' },
  { num: '03', title: 'Get staff approval',   desc: 'Our team reviews and confirms within hours.' },
  { num: '04', title: 'Fly with confidence',  desc: 'Zero surprises at the airport counter.' },
]

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── HERO ── */}
      <section className="bg-gradient-to-br from-[#0a3d8f] via-[#1565c0] to-[#1976d2] text-white">
        <div className="max-w-5xl mx-auto px-6 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm mb-6">
            ✈️ <span>Trusted by 12,000+ passengers across India</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-semibold leading-tight mb-4">
            Special baggage,<br />handled right
          </h1>
          <p className="text-lg text-blue-100 max-w-xl mx-auto mb-8">
            Pre-book sports kits, instruments, live animals & oversized items —
            transparent pricing, zero airport surprises.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <button
              onClick={() => navigate('/declare')}
              className="bg-white text-[#0a3d8f] font-medium px-8 py-3 rounded-lg hover:bg-blue-50 transition"
            >
              Book a Special Item
            </button>
            <button
              onClick={() => navigate('/register')}
              className="border border-white/50 text-white px-8 py-3 rounded-lg hover:bg-white/10 transition"
            >
              Sign Up Free
            </button>
          </div>
        </div>

        {/* Wave divider */}
        <div className="overflow-hidden leading-none">
          <svg viewBox="0 0 1440 48" xmlns="http://www.w3.org/2000/svg" className="w-full block">
            <path d="M0,48 C360,0 1080,0 1440,48 L1440,48 L0,48 Z" fill="#f9fafb" />
          </svg>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="max-w-5xl mx-auto px-6 -mt-2">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-white border border-gray-100 rounded-xl p-5 text-center shadow-sm">
              <div className="text-2xl font-semibold text-[#0a3d8f]">{s.value}</div>
              <div className="text-sm text-gray-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-semibold text-gray-800">What can you pre-book?</h2>
          <p className="text-gray-500 mt-2 text-sm">
            Select your item type during booking — eligibility is checked instantly.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <div
              key={cat.name}
              onClick={() => navigate('/declare')}
              className="bg-white border border-gray-100 rounded-xl p-5 text-center cursor-pointer
                         hover:border-[#0a3d8f] hover:shadow-md transition group"
            >
              <div className="text-3xl mb-3">{cat.icon}</div>
              <div className="text-sm font-medium text-gray-800 group-hover:text-[#0a3d8f]">
                {cat.name}
              </div>
              <div className="text-xs text-gray-400 mt-1">{cat.desc}</div>
              <div className="text-xs font-medium text-[#1565c0] mt-2">{cat.price}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="bg-white border-y border-gray-100 py-16">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-semibold text-gray-800">How it works</h2>
            <p className="text-gray-500 mt-2 text-sm">Four simple steps to a stress-free flight</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {steps.map((step, i) => (
              <div key={step.num} className="relative">
                {/* connector line */}
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-5 left-[calc(50%+28px)] w-[calc(100%-56px)] h-px bg-blue-100 z-0" />
                )}
                <div className="relative z-10 flex flex-col items-center text-center">
                  <div className="w-10 h-10 rounded-full bg-[#e6f1fb] text-[#0a3d8f] font-semibold text-sm flex items-center justify-center mb-3">
                    {step.num}
                  </div>
                  <div className="text-sm font-medium text-gray-800 mb-1">{step.title}</div>
                  <div className="text-xs text-gray-500 leading-relaxed">{step.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <div className="bg-[#0a3d8f] rounded-2xl px-8 py-12 text-center text-white">
          <h2 className="text-2xl font-semibold mb-3">Ready to fly with your special items?</h2>
          <p className="text-blue-200 text-sm mb-6 max-w-md mx-auto">
            Pre-book in minutes. No last-minute airport negotiations. No surprise fees.
          </p>
          <button
            onClick={() => navigate('/declare')}
            className="bg-white text-[#0a3d8f] font-medium px-8 py-3 rounded-lg hover:bg-blue-50 transition"
          >
            Start your booking →
          </button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-gray-100 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[#0a3d8f] font-medium">
            ✈️ AirCargo Special
          </div>
          <div className="flex gap-6 text-sm text-gray-400">
            <span className="hover:text-gray-600 cursor-pointer" onClick={() => navigate('/about')}>Help & FAQ</span>
            <span className="hover:text-gray-600 cursor-pointer" onClick={() => navigate('/login')}>Staff login</span>
            <span className="hover:text-gray-600 cursor-pointer" onClick={() => navigate('/admin')}>Admin</span>
          </div>
          <div className="text-xs text-gray-400">© 2025 AirCargo Special · MCA Project</div>
        </div>
      </footer>

    </div>
  )
}