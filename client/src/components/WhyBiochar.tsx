import React from 'react'
import {
  Droplets,
  Sprout,
  Sparkles,
  Lock,
  FlaskConical,
  ArrowRight,
  Flame,
  Trees,
} from 'lucide-react'

const BENEFITS = [
  {
    icon: Droplets,
    title: 'Holds water in the root zone',
    description:
      'Microscopic carbon pores soak up irrigation water and release it gradually during dry spells, reducing watering frequency in pots and fields.',
    tint: 'bg-[#EBF3EE] text-[#0D3B26]',
  },
  {
    icon: Sprout,
    title: 'Feeds and shelters soil microbes',
    description:
      'Its porous honeycomb surface gives beneficial soil fungi and bacteria a physical refuge from heat and drying, helping soil biology stay active.',
    tint: 'bg-[#F5EDE6] text-[#7C5338]',
  },
  {
    icon: Sparkles,
    title: 'Retains nutrients near roots',
    description:
      'Helps hold water-soluble nutrients from compost and manure so they stay available to plant roots instead of washing away during rain or watering.',
    tint: 'bg-[#EBF3EE] text-[#0D3B26]',
  },
  {
    icon: Lock,
    title: 'Stores carbon in soil',
    description:
      'Unlike ordinary compost that decomposes within a season, stable biochar carbon persists in the ground for years, improving soil tilth over time.',
    tint: 'bg-[#F5EDE6] text-[#7C5338]',
  },
]

export function WhyBiochar() {
  return (
    <section id="why-biochar" className="py-14 sm:py-20 bg-white border-b border-[#E5DEC9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Heading + 2-3 line explanation of what biochar is */}
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#EBF3EE] text-[#0D3B26] border border-[#0D3B26]/15">
            Why biochar
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1C211E] tracking-tight">
            What is biochar and why does your soil need it?
          </h2>
          <p className="text-sm sm:text-base text-[#4E5751] leading-relaxed">
            Biochar is a stable, carbon-rich charcoal made by heating clean plant biomass in a low-oxygen chamber (pyrolysis). Full of microscopic pores, it works like an underground sponge, helping hold water, nutrients, and beneficial microbes right where plant roots grow.
          </p>
        </div>

        {/* 4 Benefit Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {BENEFITS.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="rounded-3xl bg-[#FAF7F0] border border-[#E5DEC9] p-6 space-y-4 hover:border-[#0D3B26]/40 hover:shadow-md transition-all"
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center ${item.tint}`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-heading text-lg font-bold text-[#1C211E] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#4E5751] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Simple Visual Infographic: How Biochar Works */}
        <div className="rounded-3xl bg-gradient-to-br from-[#FAF7F0] to-[#F2ECE0] border border-[#E5DEC9] p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-[#7C5338]">
                  How it works underground
                </span>
                <h3 className="font-heading text-xl sm:text-2xl font-extrabold text-[#1C211E]">
                  From clean biomass to a living root sponge
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl p-4 border border-[#E5DEC9] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-xl bg-[#EBF3EE] text-[#0D3B26] flex items-center justify-center">
                      <Trees className="w-4 h-4" />
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#7C5338] hidden sm:block" />
                  </div>
                  <div className="font-heading font-bold text-sm text-[#1C211E]">
                    1. Clean biomass
                  </div>
                  <p className="text-xs text-[#4E5751] leading-relaxed">
                    Woody agricultural residues with no plastics, waste, or chemical fillers.
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-4 border border-[#E5DEC9] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-xl bg-[#F5EDE6] text-[#7C5338] flex items-center justify-center">
                      <Flame className="w-4 h-4" />
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#7C5338] hidden sm:block" />
                  </div>
                  <div className="font-heading font-bold text-sm text-[#1C211E]">
                    2. Controlled pyrolysis
                  </div>
                  <p className="text-xs text-[#4E5751] leading-relaxed">
                    Heated without oxygen to open millions of microscopic pores per gram.
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-4 border border-[#E5DEC9] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-xl bg-[#EBF3EE] text-[#0D3B26] flex items-center justify-center">
                      <Sprout className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="font-heading font-bold text-sm text-[#1C211E]">
                    3. Active root zone
                  </div>
                  <p className="text-xs text-[#4E5751] leading-relaxed">
                    Holds moisture and compost nutrients around roots for stronger growth.
                  </p>
                </div>
              </div>

              {/* Clear Placeholder for User's Real Lab Results */}
              <div className="rounded-2xl bg-white/90 border border-dashed border-[#7C5338]/40 p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#F5EDE6] text-[#7C5338] flex items-center justify-center shrink-0">
                  <FlaskConical className="w-4 h-4" />
                </div>
                <div className="text-xs text-[#4E5751] space-y-0.5">
                  <div className="font-bold text-[#1C211E]">
                    Batch lab analysis (placeholder)
                  </div>
                  <p>
                    [Placeholder: Add your verified batch lab results here, including Fixed Carbon %, pH, Moisture %, Particle Size, and downloadable Lab Report PDF.]
                  </p>
                </div>
              </div>
            </div>

            {/* Porous Biochar Soil Photo */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-[#E5DEC9] bg-white shadow-sm">
                <img
                  src="/images/biochar-hero.jpg"
                  alt="Porous biochar granules mixed into soil next to healthy white plant roots"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-64 sm:h-72 object-cover"
                />
                <div className="p-4 bg-white border-t border-[#F0EAE0] text-xs text-[#4E5751]">
                  <strong className="text-[#0D3B26]">Granular Structure:</strong> Porous biochar particles aerate compact soil and cradle moisture beside fine feeder roots.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
