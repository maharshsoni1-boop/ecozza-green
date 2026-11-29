import React from 'react'
import { Check, Package, ArrowRight } from 'lucide-react'
import type { Product, ProductVariant } from '@/components/ProductDetail'
import { getPackMeta, formatPricePerKg } from '@/lib/productData'

interface PackSizeSelectorProps {
  product: Product
  selectedVariant: ProductVariant
  onSelectVariant: (variant: ProductVariant) => void
  onBuyPack: (variant: ProductVariant) => void
}

export function PackSizeSelector({
  product,
  selectedVariant,
  onSelectVariant,
  onBuyPack,
}: PackSizeSelectorProps) {
  return (
    <section id="pack-sizes" className="py-12 sm:py-16 bg-[#FAF7F0]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10 space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F5EDE6] text-[#7C5338] border border-[#7C5338]/15">
            <Package className="w-3.5 h-3.5" />
            Choose Your Pack Size
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#1C211E] tracking-tight">
            One Pure Formula, Three Practical Packs
          </h2>
          <p className="text-sm text-[#4E5751]">
            Start small for balcony pots or pick the 5 kg bag for the lowest cost per kilogram. Free delivery on every pack.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {product.variants.map((variant) => {
            const isSelected = selectedVariant.id === variant.id
            const meta = getPackMeta(variant.weightKg)
            const perKg = formatPricePerKg(variant.price, variant.weightKg)
            const savings =
              variant.compareAtPrice && variant.compareAtPrice > variant.price
                ? variant.compareAtPrice - variant.price
                : 0
            const stockQty = variant.stockQuantity ?? 100
            const isOutOfStock = stockQty <= 0

            return (
              <div
                key={variant.id}
                onClick={() => onSelectVariant(variant)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelectVariant(variant)
                  }
                }}
                aria-pressed={isSelected}
                className={`relative rounded-3xl p-6 sm:p-7 border-2 transition-all duration-200 cursor-pointer flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B26] ${
                  isSelected
                    ? 'bg-white border-[#0D3B26] shadow-lg shadow-[#0D3B26]/10 -translate-y-0.5'
                    : 'bg-white/90 border-[#E5DEC9] hover:border-[#0D3B26]/45 hover:shadow-md'
                }`}
              >
                {/* Badge: Most Popular / Best Value */}
                {meta?.badge && (
                  <span
                    className={`absolute -top-3.5 left-6 px-3.5 py-1 rounded-full text-xs font-bold tracking-wide shadow-sm ${
                      meta.badge === 'Best Value'
                        ? 'bg-[#7C5338] text-white'
                        : 'bg-[#0D3B26] text-white'
                    }`}
                  >
                    {meta.badge}
                  </span>
                )}

                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-heading text-xl font-extrabold text-[#1C211E]">
                        {variant.title}
                      </h3>
                      <p className="text-xs text-[#4E5751] mt-0.5">
                        {meta?.packagingType || `${variant.weightKg} kg pack`}
                      </p>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'border-[#0D3B26] bg-[#0D3B26] text-white'
                          : 'border-[#D8D0BA] bg-white text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  {/* Price & MRP */}
                  <div className="mt-5 pb-4 border-b border-[#F0EAE0]">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-heading text-3xl font-extrabold text-[#0D3B26]">
                        ₹{variant.price}
                      </span>
                      {variant.compareAtPrice && (
                        <span className="text-sm line-through text-[#7B827D]">
                          MRP ₹{variant.compareAtPrice}
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-xs">
                      <span className="font-bold text-[#1C211E] bg-[#F3EDE0] px-2.5 py-1 rounded-lg">
                        ₹{perKg} per kg
                      </span>
                      {savings > 0 && (
                        <span className="font-semibold text-[#7C5338]">
                          Save ₹{savings}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="mt-4 space-y-2 text-xs text-[#4E5751]">
                    <p>
                      <strong className="text-[#1C211E]">Ideal for:</strong>{' '}
                      {meta?.idealFor || 'Pots, garden beds & trees'}
                    </p>
                    <p className="text-[#0D3B26] font-medium">
                      {isOutOfStock
                        ? 'Currently out of stock'
                        : `Free Delivery • ${stockQty} in stock`}
                    </p>
                  </div>
                </div>

                {/* Card Action */}
                <div className="mt-6 pt-2">
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={(e) => {
                      e.stopPropagation()
                      onSelectVariant(variant)
                      onBuyPack(variant)
                    }}
                    className={`w-full min-h-[44px] rounded-xl font-heading font-bold text-sm transition-all flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B26] ${
                      isSelected
                        ? 'bg-[#0D3B26] hover:bg-[#0A2F1E] text-white shadow-sm'
                        : 'border-2 border-[#0D3B26] text-[#0D3B26] hover:bg-[#EBF3EE]'
                    }`}
                  >
                    <span>{isSelected ? `Buy ${meta?.shortLabel || variant.title}` : `Select ${meta?.shortLabel || variant.title}`}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
