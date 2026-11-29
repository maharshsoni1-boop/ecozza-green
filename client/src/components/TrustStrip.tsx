import React from 'react'
import { ShieldCheck, Truck, Banknote, MapPin, Sprout } from 'lucide-react'

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'Certified',
    subtitle: 'Soil Conditioner',
  },
  {
    icon: Truck,
    title: 'Free Delivery',
    subtitle: 'Across India',
  },
  {
    icon: Banknote,
    title: 'COD Available',
    subtitle: 'Pay on delivery',
  },
  {
    icon: MapPin,
    title: 'Made in India',
    subtitle: 'Clean biomass pyrolysis',
  },
  {
    icon: Sprout,
    title: 'Safe for All Plants',
    subtitle: 'Pots, veggies & trees',
  },
]

export function TrustStrip() {
  return (
    <section
      aria-label="Key Trust Guarantees"
      className="bg-[#0D3B26] text-white border-y border-[#0A2F1E]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
          {TRUST_ITEMS.map((item, idx) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className={`flex items-center gap-3 ${
                  idx === TRUST_ITEMS.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#E8D5A7]" />
                </div>
                <div>
                  <div className="font-heading text-sm font-bold text-white leading-tight">
                    {item.title}
                  </div>
                  <div className="text-xs text-emerald-100/80">{item.subtitle}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
