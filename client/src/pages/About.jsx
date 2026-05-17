import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const FAQS = [
  {
    q: 'What items can I pre-book?',
    a: 'Sports kits, musical instruments, live animals, oversized baggage, medical equipment, fragile artwork, bicycles/surfboards, and select hazardous goods (subject to special approval).',
  },
  {
    q: 'How is the price calculated?',
    a: 'Each category has a base fee plus a per-kg surcharge and a fixed slot handling fee. The live pricing calculator on the booking page shows your exact charge before you confirm — no hidden fees.',
  },
  {
    q: 'How long does staff approval take?',
    a: 'Most requests are reviewed within 2–4 hours. You will receive an email notification as soon as your item is approved or if additional information is required.',
  },
  {
    q: 'What are the size and weight limits?',
    a: 'Limits vary by category. Generally, items over 150 cm in any single dimension or over 50 kg require special approval. The declaration form flags any violations instantly during booking.',
  },
  {
    q: 'Can I carry live animals on all routes?',
    a: 'No. Live animal transport is only available on select routes. Eligibility is checked automatically during booking based on the flight you select. The system will alert you if your route is not supported.',
  },
  {
    q: 'What happens if my item is rejected?',
    a: 'You will receive a full refund within 3–5 business days along with an email explaining the reason for rejection. You may also contact staff support to understand eligibility criteria.',
  },
  {
    q: 'Do I need any documentation for live animals?',
    a: 'Yes. A valid veterinary certificate is required for all live animal bookings. This must be presented at check-in. Failure to produce documentation may result in denied boarding of the animal.',
  },
  {
    q: 'Can I cancel or modify a booking after confirmation?',
    a: 'Cancellations can be requested before staff approval. Once approved, please contact airline support at least 24 hours before departure. Modification of item details is not supported after submission.',
  },
  {
    q: 'What makes hazardous goods special?',
    a: 'Hazardous goods require IATA certification documents and are only permitted on select routes. They are subject to mandatory staff review and may be rejected if documentation is incomplete or the route is not approved.',
  },
]

const LIMITS = [
  { icon:'⚽', cat:'Sports kit',        weight:'32 kg',  dim:'No specific limit', note:'—'                         },
  { icon:'🎸', cat:'Instrument',        weight:'20 kg',  dim:'150 × 60 × 40 cm', note:'Hard case required'         },
  { icon:'🐾', cat:'Live animal',       weight:'30 kg',  dim:'IATA crate size',   note:'Vet certificate required'   },
  { icon:'📦', cat:'Oversized baggage', weight:'50 kg',  dim:'150 cm any side',   note:'—'                         },
  { icon:'🩺', cat:'Medical equipment', weight:'50 kg',  dim:'No specific limit', note:'Free of charge'             },
  { icon:'🖼️', cat:'Fragile artwork',   weight:'20 kg',  dim:'100 × 80 × 20 cm', note:'Custom packaging required'  },
  { icon:'🚲', cat:'Cycle / board',     weight:'25 kg',  dim:'180 × 70 × 50 cm', note:'Must be deflated'           },
  { icon:'⚗️', cat:'Hazardous goods',   weight:'15 kg',  dim:'60 × 30 × 30 cm',  note:'IATA cert + select routes'  },
]

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div
      className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm cursor-pointer"
      onClick={() => setOpen(o => !o)}
    >
      <div className="flex items-center justify-between px-5 py-4 gap-4">
        <p className="text-sm font-medium text-gray-800">{q}</p>
        <span className={`text-gray-400 text-lg transition-transform shrink-0 ${open ? 'rotate-45' : ''}`}>+</span>
      </div>
      {open && (
        <div className="px-5 pb-4 text-sm text-gray-500 leading-relaxed border-t border-gray-100">
          {a}
        </div>
      )}
    </div>
  )
}

export default function About() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Hero */}
      <div className="bg-[#0a3d8f] text-white text-center px-6 py-16">
        <div className="text-4xl mb-4">✈️</div>
        <h1 className="text-3xl font-semibold mb-3">Help & FAQ</h1>
        <p className="text-blue-200 text-sm max-w-xl mx-auto leading-relaxed">
          Everything you need to know about pre-booking special items with AirCargo Special.
          Can't find your answer? Contact our support team.
        </p>
        <button
          onClick={() => navigate('/declare')}
          className="mt-6 bg-white text-[#0a3d8f] font-medium px-8 py-3 rounded-lg hover:bg-blue-50 transition text-sm"
        >
          Book a special item →
        </button>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12 space-y-12">

        {/* How it works */}
        <section>
          <h2 className="text-lg font-semibold text-gray-800 mb-6">How AirCargo Special works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { num:'01', icon:'📋', title:'Declare your item',   desc:'Fill in type, weight & dimensions during booking.' },
              { num:'02', icon:'💰', title:'See instant pricing', desc:'Live calculator shows exact charges upfront — no surprises.' },
              { num:'03', icon:'🔍', title:'Staff review',        desc:'Our team reviews and confirms within 2–4 hours.' },
              { num:'04', icon:'🛫', title:'Fly with confidence', desc:'Your item is pre-cleared before you reach the airport.' },
            ].map(s => (
              <div key={s.num} className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm text-center">
                <div className="text-3xl mb-2">{s.icon}</div>
                <div className="text-xs text-[#0a3d8f] font-semibold mb-1">Step {s.num}</div>
                <div className="text-sm font-medium text-gray-800 mb-1">{s.title}</div>
                <div className="text-xs text-gray-500 leading-relaxed">{s.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Weight & size limits table */}
        <section>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Size & weight limits by category</h2>
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
            <div className="hidden md:grid grid-cols-[1.5fr_1fr_2fr_2fr]
                            gap-4 px-6 py-3 bg-gray-50 border-b border-gray-100
                            text-xs font-medium text-gray-400 uppercase tracking-wide">
              <span>Category</span><span>Max weight</span><span>Max dimensions</span><span>Notes</span>
            </div>
            {LIMITS.map((l, i) => (
              <div key={l.cat}
                className={`flex flex-col md:grid md:grid-cols-[1.5fr_1fr_2fr_2fr]
                  gap-2 md:gap-4 px-6 py-4 text-sm
                  ${i !== 0 ? 'border-t border-gray-100' : ''}`}>
                <div className="flex items-center gap-2 font-medium text-gray-800">
                  <span className="text-lg">{l.icon}</span> {l.cat}
                </div>
                <div className="text-gray-600">{l.weight}</div>
                <div className="text-gray-600">{l.dim}</div>
                <div className="text-gray-400 text-xs">{l.note}</div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Frequently asked questions</h2>
          <div className="space-y-3">
            {FAQS.map(f => <FaqItem key={f.q} q={f.q} a={f.a} />)}
          </div>
        </section>

        {/* Contact / CTA */}
        <section className="bg-[#0a3d8f] rounded-2xl px-8 py-10 text-center text-white">
          <h2 className="text-xl font-semibold mb-2">Still have questions?</h2>
          <p className="text-blue-200 text-sm mb-6 max-w-md mx-auto">
            Our support team is available 7 days a week to help you with any booking queries.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <a href="mailto:support@aircargo.com"
              className="bg-white text-[#0a3d8f] font-medium px-6 py-2.5 rounded-lg hover:bg-blue-50 transition text-sm">
              📧 Email support
            </a>
            <button onClick={() => navigate('/declare')}
              className="border border-white/40 text-white px-6 py-2.5 rounded-lg hover:bg-white/10 transition text-sm">
              Book a special item →
            </button>
          </div>
        </section>

      </div>
    </div>
  )
}