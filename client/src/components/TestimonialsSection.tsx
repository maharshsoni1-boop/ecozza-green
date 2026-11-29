import React from 'react'
import { Star, Image as ImageIcon, MapPin } from 'lucide-react'

interface TestimonialPlaceholder {
  id: string
  name: string
  city: string
  role: string
  rating: number
  quote: string
  photoCaption: string
}

const TESTIMONIAL_PLACEHOLDERS: TestimonialPlaceholder[] = [
  {
    id: 't1',
    name: '[Customer Name, Home Gardener]',
    city: 'Ahmedabad, Gujarat',
    role: 'Terrace Garden • 1 kg Pouch',
    rating: 5,
    quote:
      '[Placeholder testimonial: Replace with real customer feedback about potted plants staying hydrated longer in summer heat.]',
    photoCaption: 'Plant / Terrace Pot Photo Placeholder',
  },
  {
    id: 't2',
    name: '[Customer Name, Nursery Owner]',
    city: 'Pune, Maharashtra',
    role: 'Plant Nursery • 5 kg Bag',
    rating: 5,
    quote:
      '[Placeholder testimonial: Replace with real grower feedback on seedling root strength and potting mix aeration.]',
    photoCaption: 'Nursery Sapling Photo Placeholder',
  },
  {
    id: 't3',
    name: '[Customer Name, Farmer]',
    city: 'Anand, Gujarat',
    role: 'Vegetable & Orchard Plot',
    rating: 5,
    quote:
      '[Placeholder testimonial: Replace with real farmer experience on soil moisture retention and crop resilience.]',
    photoCaption: 'Farm Field Photo Placeholder',
  },
]

export function TestimonialsSection() {
  return (
    <section
      id="reviews"
      className="py-14 sm:py-20 bg-[#FAF7F0] border-b border-[#E5DEC9]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl mx-auto text-center space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#EBF3EE] text-[#0D3B26] border border-[#0D3B26]/15">
            Customer Feedback
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1C211E] tracking-tight">
            From Terrace Gardens to Indian Farms
          </h2>
          <p className="text-sm text-[#4E5751]">
            Sample layout ready for your verified grower stories and real plant/farm photos.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIAL_PLACEHOLDERS.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-3xl border border-[#E5DEC9] overflow-hidden shadow-sm flex flex-col justify-between"
            >
              {/* Plant / Farm Photo Placeholder */}
              <div className="h-44 bg-[#F2ECE0] border-b border-dashed border-[#D8D0BA] flex flex-col items-center justify-center p-4 text-center">
                <div className="w-11 h-11 rounded-2xl bg-white/90 border border-[#E5DEC9] text-[#7C5338] flex items-center justify-center mb-2">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold text-[#7C5338]">
                  {item.photoCaption}
                </span>
                <span className="text-[11px] text-[#4E5751] mt-0.5">
                  Replace with customer plant or farm photo
                </span>
              </div>

              {/* Rating + Quote + Author */}
              <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <div
                    className="flex items-center gap-1 text-[#B6862C]"
                    aria-label={`${item.rating} out of 5 stars`}
                  >
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-[#B6862C] text-[#B6862C]" />
                    ))}
                  </div>
                  <p className="text-sm text-[#313934] leading-relaxed italic">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-[#F0EAE0]">
                  <div className="font-heading font-bold text-sm text-[#1C211E]">
                    {item.name}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#4E5751] mt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#7C5338]" />
                      {item.city}
                    </span>
                    <span className="text-[11px] font-medium text-[#0D3B26]">
                      {item.role}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
