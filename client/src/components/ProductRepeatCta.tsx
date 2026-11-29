import React from 'react'
import { ArrowRight, ShoppingBag, Truck, CheckCircle2 } from 'lucide-react'
import type { Product, ProductVariant } from '@/components/ProductDetail'
import { getPackMeta, formatPricePerKg } from '@/lib/productData'

interface ProductRepeatCtaProps {
  product: Product
  selectedVariant: ProductVariant
  onSelectVariant: (variant: ProductVariant) => void
  onBuyNow: (product: Product, variant: ProductVariant, quantity: number) => void
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void
}

export function ProductRepeatCta({
  product,
  selectedVariant,
  onSelectVariant,
  onBuyNow,
  onAddToCart,
}: ProductRepeatCtaProps) {
  const stockQty = selectedVariant?.stockQuantity ?? 100
  const isOutOfStock = stockQty <= 0

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-[#E5DEC9]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#FAF7F0] to-[#F3EDE0] border border-[#E5DEC9] p-6 sm:p-8 lg:p-10 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
            {/* Compact Product Image */}
            <div className="md:col-span-4">
              <div className="aspect-square max-w-[240px] mx-auto rounded-2xl overflow-hidden border border-[#E5DEC9] bg-white shadow-sm">
                <img
                  src="/images/biochar-soil-enhancer-front.jpg"
                  alt="Ecozza Green Biochar Soil Enhancer pouch"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Summary + Pack Toggle + Buy Now */}
            <div className="md:col-span-8 space-y-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D3B26] bg-[#EBF3EE] px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Ready to Ship
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C5338] bg-white px-2.5 py-1 rounded-full border border-[#E5DEC9]">
                    <Truck className="w-3.5 h-3.5" /> Free Delivery
                  </span>
                </div>
                <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#1C211E]">
                  {product.name}
                </h2>
                <p className="text-sm text-[#4E5751]">
                  Pick your pack size and get carbon-rich biochar delivered straight to your home, nursery, or farm.
                </p>
              </div>

              {/* Compact Pack Pills */}
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const isSelected = selectedVariant.id === v.id
                  const meta = getPackMeta(v.weightKg)
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => onSelectVariant(v)}
                      aria-pressed={isSelected}
                      className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B26] ${
                        isSelected
                          ? 'border-[#0D3B26] bg-[#0D3B26] text-white shadow-sm'
                          : 'border-[#D8D0BA] bg-white text-[#1C211E] hover:border-[#0D3B26]'
                      }`}
                    >
                      {meta?.shortLabel || v.title}, ₹{v.price}
                    </button>
                  )
                })}
              </div>

              {/* Price & Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#E5DEC9]">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-heading text-3xl font-extrabold text-[#0D3B26]">
                      ₹{selectedVariant.price}
                    </span>
                    {selectedVariant.compareAtPrice && (
                      <span className="text-sm line-through text-[#7B827D]">
                        MRP ₹{selectedVariant.compareAtPrice}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-[#4E5751]">
                    ₹{formatPricePerKg(selectedVariant.price, selectedVariant.weightKg)} / kg • Cash on Delivery available
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => onBuyNow(product, selectedVariant, 1)}
                    className="min-h-[46px] px-6 rounded-xl bg-[#0D3B26] hover:bg-[#0A2F1E] disabled:bg-slate-300 text-white font-heading font-bold text-sm shadow-md shadow-[#0D3B26]/20 transition-all flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0D3B26]"
                  >
                    <span>Buy Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => onAddToCart(product, selectedVariant, 1)}
                    className="min-h-[46px] px-5 rounded-xl border-2 border-[#0D3B26] bg-white hover:bg-[#EBF3EE] text-[#0D3B26] font-heading font-bold text-sm transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B26]"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
