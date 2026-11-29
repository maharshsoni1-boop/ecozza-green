import React, { useState } from 'react'
import { ChevronDown, HelpCircle } from 'lucide-react'

interface FaqItem {
  question: string
  answer: string
}

const FAQS: FaqItem[] = [
  {
    question: 'Is it organic?',
    answer:
      'Yes. Ecozza Green Biochar Soil Enhancer is produced purely from clean, plant-based agricultural biomass without synthetic chemicals, sewage waste, or fillers. It is safe for kitchen gardens, fruit trees, indoor pots, and organic farming practices.',
  },
  {
    question: 'How often should I apply it?',
    answer:
      'Because biochar carbon does not decompose quickly like regular compost, you only need to apply it once every 1 to 2 years in pots, garden beds, or orchards. It stays active in the root zone across multiple growing seasons.',
  },
  {
    question: 'Which crops and plants can I use it on?',
    answer:
      'It is safe for all plants, including indoor foliage, flowering plants (roses, hibiscus, adenium), terrace vegetable beds (tomato, chilli, leafy greens), nursery seedlings, and orchard trees (mango, guava, citrus, pomegranate) as well as field crops.',
  },
  {
    question: 'How is it made?',
    answer:
      'Biochar is made through pyrolysis by heating clean woody agricultural biomass at high temperatures inside an oxygen-limited chamber. Instead of burning to ash, the plant material converts into a stable, porous carbon matrix.',
  },
  {
    question: 'What is the delivery time?',
    answer:
      'We offer free pan-India delivery. Orders typically reach Gujarat and nearby states within 2-3 business days, and other parts of India within 3-6 business days. Enter your 6-digit pincode at the top of the page for an instant estimate.',
  },
]

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section id="faq" className="py-14 sm:py-20 bg-white border-b border-[#E5DEC9]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F5EDE6] text-[#7C5338] border border-[#7C5338]/15">
            <HelpCircle className="w-3.5 h-3.5" />
            Common Questions
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#1C211E] tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-[#4E5751]">
            Everything home gardeners, nurseries, and farmers ask before ordering.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx
            return (
              <div
                key={faq.question}
                className={`rounded-2xl border transition-colors ${
                  isOpen
                    ? 'bg-[#FAF7F0] border-[#0D3B26]/35'
                    : 'bg-white border-[#E5DEC9] hover:border-[#0D3B26]/25'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full min-h-[56px] px-5 py-4 text-left flex items-center justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B26] rounded-2xl"
                >
                  <span className="font-heading font-bold text-sm sm:text-base text-[#1C211E]">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#0D3B26] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-0 text-sm text-[#4E5751] leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
