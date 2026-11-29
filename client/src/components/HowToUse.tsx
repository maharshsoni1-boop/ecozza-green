import React from 'react'
import { Flower2, Sprout, Tractor, Droplets, Layers, CheckCircle2 } from 'lucide-react'

const STEPS = [
  {
    step: 'Step 01',
    title: 'Measure by Your Growing Setup',
    icon: Layers,
    summary:
      'Measure the recommended dose of Biochar Soil Enhancer for your pots, garden beds, or farm plots.',
    dosages: [
      {
        label: 'Per Pot (Home & Terrace)',
        dose: '50-100 g',
        note: 'About 1-2 handfuls per 8-12 inch pot',
        icon: Flower2,
      },
      {
        label: 'Per Plant / Sapling',
        dose: '250-500 g',
        note: 'Mix into planting pit or around root ring',
        icon: Sprout,
      },
      {
        label: 'Per Acre (Farms & Nurseries)',
        dose: '250-500 kg',
        note: 'Broadcast and till into top 15 cm soil',
        icon: Tractor,
      },
    ],
  },
  {
    step: 'Step 02',
    title: 'Blend with Water or Compost',
    icon: Droplets,
    summary:
      'Stir the granules into water to make an easy-to-pour slurry (as shown on the pack), or pre-mix with vermicompost or farmyard manure for 24 hours.',
    tip: 'Pre-wetting helps the granules settle cleanly into soil without dust.',
  },
  {
    step: 'Step 03',
    title: 'Apply Near Roots & Water Well',
    icon: CheckCircle2,
    summary:
      'Work gently into the top 2-4 inches of soil around the active root zone, cover lightly with soil, and water thoroughly.',
    tip: 'Because biochar does not decompose quickly, one application supports soil for 1-2+ years.',
  },
]

export function HowToUse() {
  return (
    <section
      id="how-to-apply"
      className="py-14 sm:py-20 bg-[#FAF7F0] border-b border-[#E5DEC9]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="max-w-2xl mx-auto text-center space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F5EDE6] text-[#7C5338] border border-[#7C5338]/15">
            How to apply
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1C211E] tracking-tight">
            Simple 3-step application and dosage
          </h2>
          <p className="text-sm sm:text-base text-[#4E5751]">
            Easy to apply by hand in terrace pots or with standard farm tools across open acreage.
          </p>
        </div>

        {/* 3 Steps Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {STEPS.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.step}
                className="bg-white rounded-3xl border border-[#E5DEC9] p-6 sm:p-7 shadow-sm flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#0D3B26] text-white">
                      {item.step}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-[#EBF3EE] text-[#0D3B26] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <h3 className="font-heading text-xl font-bold text-[#1C211E]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#4E5751] leading-relaxed">
                    {item.summary}
                  </p>

                  {item.dosages && (
                    <div className="space-y-2.5 pt-1">
                      {item.dosages.map((d) => {
                        const DoseIcon = d.icon
                        return (
                          <div
                            key={d.label}
                            className="p-3 rounded-2xl bg-[#FAF7F0] border border-[#E5DEC9] flex items-center gap-3"
                          >
                            <div className="w-9 h-9 rounded-xl bg-white border border-[#E5DEC9] text-[#0D3B26] flex items-center justify-center shrink-0">
                              <DoseIcon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[#1C211E]">
                                  {d.label}
                                </span>
                                <span className="text-xs font-extrabold text-[#0D3B26] bg-[#EBF3EE] px-2 py-0.5 rounded-md shrink-0">
                                  {d.dose}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#4E5751] mt-0.5">{d.note}</p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>

                {item.tip && (
                  <div className="p-3.5 rounded-2xl bg-[#EBF3EE]/75 border border-[#0D3B26]/15 text-xs text-[#0D3B26] font-medium leading-relaxed">
                    <strong>Tip:</strong> {item.tip}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Visual Pack Back Reference */}
        <div className="bg-white rounded-3xl border border-[#E5DEC9] p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6">
          <img
            src="/images/biochar-soil-enhancer-back.jpg"
            alt="Back of Ecozza Green Biochar Soil Enhancer pouch illustrating the 3-step slurry method"
            loading="lazy"
            decoding="async"
            className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover border border-[#E5DEC9] shrink-0"
          />
          <div className="space-y-1.5 text-center sm:text-left">
            <div className="text-xs font-bold uppercase tracking-wider text-[#7C5338]">
              Printed on every pouch
            </div>
            <h3 className="font-heading text-lg font-bold text-[#1C211E]">
              Suitable for potted plants, kitchen gardens, nurseries and farms
            </h3>
            <p className="text-xs sm:text-sm text-[#4E5751] max-w-2xl">
              Use dry with potting mix during repotting, or stir with water into a free-flowing slurry for established plants. Ecozza Green is a soil conditioner that works alongside your regular compost or nutrients.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
