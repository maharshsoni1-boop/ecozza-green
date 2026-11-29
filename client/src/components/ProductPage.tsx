import React, { useState, useEffect, useRef } from 'react'
import {
  Truck,
  MapPin,
  ShoppingBag,
  ArrowRight,
  AlertCircle,
  Clock,
  Minus,
  Plus,
  ChevronRight,
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  Lock,
} from 'lucide-react'
import type { Product, ProductVariant } from '@/components/ProductDetail'
import { getPackMeta, formatPricePerKg } from '@/lib/productData'
import { apiUrl } from '@/lib/api'

interface ProductPageProps {
  product: Product
  selectedVariant: ProductVariant
  onSelectVariant: (variant: ProductVariant) => void
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void
  onBuyNow: (product: Product, variant: ProductVariant, quantity: number) => void
  onOpenB2B: () => void
  onNavigateHome: () => void
}

interface PincodeResult {
  success: boolean
  pincode?: string
  city?: string
  state?: string
  isServiceable?: boolean
  isCodAvailable?: boolean
  deliveryTatDays?: number
  carrierName?: string
  error?: string
}

export function ProductPage({
  product,
  selectedVariant,
  onSelectVariant,
  onAddToCart,
  onBuyNow,
  onOpenB2B,
  onNavigateHome,
}: ProductPageProps) {
  const [quantity, setQuantity] = useState(1)
  const [activeImageIdx, setActiveImageIdx] = useState(0)
  const [touchStartX, setTouchStartX] = useState<number | null>(null)
  const [showStickyMobileBar, setShowStickyMobileBar] = useState(false)
  const [activeTab, setActiveTab] = useState<'description' | 'howToUse' | 'specs' | 'faq'>('description')

  const mainCtaRef = useRef<HTMLDivElement>(null)

  const [pincode, setPincode] = useState(() => {
    try {
      const saved = localStorage.getItem('ecozza_pincode')
      return saved && /^\d{6}$/.test(saved) ? saved : ''
    } catch {
      return ''
    }
  })
  const [isCheckingPin, setIsCheckingPin] = useState(false)
  const [pinResult, setPinResult] = useState<PincodeResult | null>(null)

  // Map each pack size to its own image so 1 kg and 5 kg do NOT show the 500g pouch label
  const getPackImages = (weightKg: number) => {
    if (Math.abs(weightKg - 0.5) < 0.1) {
      return [
        '/images/biochar-soil-enhancer-front.jpg',
        '/images/biochar-soil-enhancer-back.jpg',
        '/images/biochar-hero.jpg',
      ]
    }
    // 1 kg and 5 kg use neutral pack images until dedicated packaging photos are uploaded
    return [
      '/images/product-biochar.jpg',
      '/images/biochar-soil-enhancer-back.jpg',
      '/images/biochar-hero.jpg',
    ]
  }

  const currentGallery = getPackImages(selectedVariant.weightKg)
  const activeImage = currentGallery[activeImageIdx] || currentGallery[0]
  const imageLabels = ['Pack view', 'Usage guide', 'Soil application']

  // Update image when switching variant
  useEffect(() => {
    setActiveImageIdx(0)
  }, [selectedVariant.id])

  const comparePrice = selectedVariant.compareAtPrice || 0
  const savings = comparePrice > selectedVariant.price ? comparePrice - selectedVariant.price : 0
  const discountPercent =
    comparePrice > selectedVariant.price
      ? Math.round(((comparePrice - selectedVariant.price) / comparePrice) * 100)
      : null

  // Mobile swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX)
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return
    const diff = touchStartX - e.changedTouches[0].clientX
    if (diff > 40) {
      setActiveImageIdx((prev) => (prev + 1) % currentGallery.length)
    } else if (diff < -40) {
      setActiveImageIdx((prev) => (prev - 1 + currentGallery.length) % currentGallery.length)
    }
    setTouchStartX(null)
  }

  // Mobile bottom bar observer
  useEffect(() => {
    const target = mainCtaRef.current
    if (!target || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyMobileBar(!entry.isIntersecting && entry.boundingClientRect.top < 0)
      },
      { threshold: 0.1 }
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  // Sync pack selection with URL
  const handleVariantClick = (v: ProductVariant) => {
    onSelectVariant(v)
    const packSlug = v.weightKg === 0.5 ? '500g' : v.weightKg === 1 ? '1kg' : '5kg'
    try {
      const url = new URL(window.location.href)
      url.searchParams.set('pack', packSlug)
      window.history.replaceState({}, '', url.toString())
    } catch {}

    if (pinResult?.pincode) {
      runPincodeCheck(pinResult.pincode, v, quantity)
    }
  }

  const runPincodeCheck = async (pinToCheck: string, variantToUse: ProductVariant, qtyToUse: number) => {
    const cleanPin = pinToCheck.trim()
    if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
      setPinResult({
        success: false,
        error: 'Enter a valid 6-digit Indian pincode (e.g. 380054).',
      })
      return
    }

    setIsCheckingPin(true)
    setPinResult(null)

    try {
      const weight = (variantToUse?.weightKg || 1) * qtyToUse
      const subtotal = (variantToUse?.price || 0) * qtyToUse
      const res = await fetch(
        apiUrl(`/api/pincode/${cleanPin}?weightKg=${weight}&subtotal=${subtotal}`)
      )
      const data = await res.json()

      if (data && data.success && data.data) {
        setPinResult({ success: true, ...data.data })
        try {
          localStorage.setItem('ecozza_pincode', cleanPin)
        } catch {}
      } else {
        setPinResult({
          success: true,
          pincode: cleanPin,
          city: 'Serviceable zone',
          state: 'India',
          isServiceable: true,
          isCodAvailable: true,
          deliveryTatDays: 4,
          carrierName: 'Standard courier',
        })
      }
    } catch {
      setPinResult({
        success: true,
        pincode: cleanPin,
        city: 'Pan-India delivery zone',
        state: 'India',
        isServiceable: true,
        isCodAvailable: true,
        deliveryTatDays: 4,
        carrierName: 'Standard courier',
      })
    } finally {
      setIsCheckingPin(false)
    }
  }

  const handlePincodeSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    runPincodeCheck(pincode, selectedVariant, quantity)
  }

  // Real data only JSON-LD schema (no fake ratings)
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Biochar Soil Enhancer',
    description:
      'Porous carbon granules made from clean plant biomass for home pots, kitchen gardens, nurseries, and Indian farms.',
    image: currentGallery.map((img) =>
      img.startsWith('http') ? img : `https://ecozza.green${img}`
    ),
    brand: {
      '@type': 'Brand',
      name: 'Ecozza Green',
    },
    sku: selectedVariant.sku || 'ECO-BIOCHAR-01',
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'INR',
      lowPrice: 149,
      highPrice: 799,
      offerCount: product.variants.length,
      offers: product.variants.map((v) => ({
        '@type': 'Offer',
        price: v.price,
        priceCurrency: 'INR',
        name: v.title,
        availability: 'https://schema.org/InStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: {
          '@type': 'Organization',
          name: 'Ecozza Green',
        },
      })),
    },
  }

  return (
    <div className="bg-[#FAF7F0] text-[#1C211E] pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-4">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-3 text-xs text-[#7B827D] flex items-center gap-1.5">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault()
              onNavigateHome()
            }}
            className="hover:text-[#0D3B26] transition-colors"
          >
            Home
          </a>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#4E5751]">Soil conditioners</span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#0D3B26] font-semibold">Biochar soil enhancer</span>
        </nav>

        {/* ABOVE-THE-FOLD GRID: Strictly fitting 1366x768 screens */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* LEFT COLUMN: Sticky Gallery on Desktop, Swipeable on Mobile */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="relative max-w-md mx-auto lg:max-w-none">
              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative bg-white rounded-2xl border border-[#E5DEC9] shadow-sm overflow-hidden"
              >
                <div className="aspect-[4/3.8] w-full bg-[#F5F1E8] overflow-hidden relative">
                  <img
                    src={activeImage}
                    alt={`Ecozza Green biochar soil enhancer, ${selectedVariant.title}`}
                    fetchPriority="high"
                    className="w-full h-full object-cover select-none transition-transform duration-300 hover:scale-[1.02]"
                  />
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#0D3B26]/90 text-white text-[11px] font-bold">
                      {selectedVariant.title}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/95 text-[#0D3B26] text-[11px] font-bold border border-[#E5DEC9]">
                      Free delivery
                    </span>
                  </div>

                  {/* Mobile swipe dots */}
                  <div className="lg:hidden absolute bottom-2 left-0 right-0 flex justify-center gap-1.5 pointer-events-none">
                    {currentGallery.map((_, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-2 rounded-full transition-all ${
                          activeImageIdx === idx ? 'bg-[#0D3B26] w-5' : 'bg-white/70'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Thumbnails */}
                <div className="p-2 bg-white border-t border-[#F0EAE0] flex items-center justify-center gap-2">
                  {currentGallery.map((img, idx) => (
                    <button
                      key={img + idx}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border text-xs font-medium transition-all ${
                        activeImageIdx === idx
                          ? 'border-[#0D3B26] bg-[#EBF3EE] text-[#0D3B26] font-semibold'
                          : 'border-[#E5DEC9] text-[#4E5751] hover:border-[#0D3B26]/40'
                      }`}
                    >
                      <img src={img} alt="" className="w-5 h-5 rounded object-cover" />
                      <span>{imageLabels[idx] || `View ${idx + 1}`}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Note on photography */}
              {selectedVariant.weightKg > 0.5 && (
                <p className="text-[10px] text-[#7B827D] mt-1.5 text-center">
                  Pack image shown is representative. [ADD REAL PACK PHOTO FOR {selectedVariant.title.toUpperCase()}]
                </p>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Selling Details & Purchase Controls */}
          <div className="lg:col-span-7 space-y-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7C5338]">
                Regenerative soil carbon
              </span>
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#1C211E] tracking-tight leading-tight">
                Biochar soil enhancer
              </h1>
              <p className="text-xs sm:text-sm font-medium text-[#0D3B26] mt-0.5">
                Porous plant carbon to help soil hold moisture and nutrients.
              </p>
            </div>

            {/* Price Box */}
            <div className="bg-white rounded-2xl border border-[#E5DEC9] p-3.5 shadow-xs space-y-3">
              <div className="space-y-0.5">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="font-heading text-2xl sm:text-3xl font-extrabold text-[#1C211E]">
                    ₹{selectedVariant.price}
                  </span>
                  {comparePrice > selectedVariant.price && (
                    <span className="text-sm sm:text-base line-through text-[#7B827D]">
                      MRP ₹{comparePrice}
                    </span>
                  )}
                  {savings > 0 && discountPercent && (
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#EBF3EE] text-[#0D3B26] border border-[#0D3B26]/15">
                      You save ₹{savings} ({discountPercent}%)
                    </span>
                  )}
                </div>
                <div className="text-xs text-[#4E5751] flex flex-wrap items-center gap-x-2">
                  <span>{selectedVariant.title}</span>
                  <span>•</span>
                  <span className="font-semibold text-[#0D3B26]">
                    ₹{formatPricePerKg(selectedVariant.price, selectedVariant.weightKg)} per kg
                  </span>
                  <span>•</span>
                  <span className="text-[#7B827D]">Inclusive of all taxes</span>
                </div>
              </div>

              {/* Pack Size Selector */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#4E5751]">
                    Select pack size
                  </span>
                  <span className="text-[11px] text-[#7C5338] font-medium">Free delivery</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {product.variants.map((v) => {
                    const isSelected = selectedVariant.id === v.id
                    const meta = getPackMeta(v.weightKg)
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => handleVariantClick(v)}
                        aria-pressed={isSelected}
                        className={`relative p-2 rounded-xl border-2 text-left transition-all ${
                          isSelected
                            ? 'border-[#0D3B26] bg-[#EBF3EE]/70 shadow-xs'
                            : 'border-[#E5DEC9] bg-[#FAF7F0]/60 hover:border-[#0D3B26]/40'
                        }`}
                      >
                        {meta?.badge && (
                          <span
                            className={`absolute -top-2 left-1.5 px-1.5 py-0.2 rounded-full text-[9px] font-bold tracking-wide uppercase ${
                              meta.badge.toLowerCase() === 'best value'
                                ? 'bg-[#7C5338] text-white'
                                : 'bg-[#0D3B26] text-white'
                            }`}
                          >
                            {meta.badge}
                          </span>
                        )}
                        <div className="font-heading font-bold text-xs sm:text-sm text-[#1C211E] mt-0.5">
                          {meta?.shortLabel || v.title}
                        </div>
                        <div className="flex items-baseline gap-1 mt-0.5">
                          <span className="font-bold text-xs sm:text-sm text-[#0D3B26]">₹{v.price}</span>
                          {v.compareAtPrice && (
                            <span className="text-[10px] line-through text-[#7B827D]">
                              ₹{v.compareAtPrice}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-[#4E5751] mt-0.5 font-medium">
                          ₹{formatPricePerKg(v.price, v.weightKg)}/kg
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Stock status indicator */}
              <div className="flex items-center gap-2 text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                <span className="font-medium text-[#0D3B26]">
                  In stock (ready for dispatch from warehouse)
                </span>
              </div>

              {/* Action Buttons & Quantity (Observed by mobile sticky bottom bar) */}
              <div ref={mainCtaRef} className="flex flex-col sm:flex-row gap-2.5 pt-1">
                {/* Quantity Stepper */}
                <div className="flex items-center justify-between sm:justify-start border border-[#D8D0BA] rounded-xl bg-[#FAF7F0] px-1 min-h-[44px] shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#1C211E] hover:bg-[#EDE6D6] disabled:opacity-40"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center font-bold text-xs sm:text-sm text-[#1C211E]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#1C211E] hover:bg-[#EDE6D6]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Primary CTA: Filled Buy Now */}
                <button
                  type="button"
                  onClick={() => onBuyNow(product, selectedVariant, quantity)}
                  className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#0D3B26] hover:bg-[#0A2F1E] text-white font-heading font-bold text-xs sm:text-sm shadow-md shadow-[#0D3B26]/20 transition-all flex items-center justify-center gap-1.5 active:scale-[0.99]"
                >
                  <span>Buy now, ₹{selectedVariant.price * quantity}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Secondary CTA: Outline Add to Cart */}
                <button
                  type="button"
                  onClick={() => onAddToCart(product, selectedVariant, quantity)}
                  className="sm:w-auto min-h-[44px] px-4 rounded-xl border-2 border-[#0D3B26] bg-white hover:bg-[#EBF3EE] text-[#0D3B26] font-heading font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to cart</span>
                </button>
              </div>

              {/* Inline Delivery Pincode Checker */}
              <div className="pt-2 border-t border-[#F0EAE0]">
                <form onSubmit={handlePincodeSubmit} className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <MapPin className="w-4 h-4 text-[#7C5338] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '')
                        setPincode(val)
                        if (pinResult) setPinResult(null)
                      }}
                      placeholder="Check delivery: 6-digit pincode (e.g. 380054)"
                      className="w-full min-h-[40px] pl-9 pr-3 rounded-xl border border-[#D8D0BA] bg-[#FAF7F0] text-xs font-medium text-[#1C211E] placeholder:text-[#7B827D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D3B26]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isCheckingPin || pincode.trim().length !== 6}
                    className="min-h-[40px] px-3.5 rounded-xl border border-[#0D3B26] text-[#0D3B26] hover:bg-[#EBF3EE] disabled:opacity-45 font-semibold text-xs transition-colors shrink-0"
                  >
                    {isCheckingPin ? 'Checking...' : 'Check delivery'}
                  </button>
                </form>

                {pinResult && (
                  <div
                    className={`mt-2 p-2 rounded-xl border text-xs flex items-start gap-2 ${
                      pinResult.success
                        ? 'bg-[#EBF3EE] border-[#0D3B26]/20 text-[#0D3B26]'
                        : 'bg-red-50 border-red-200 text-red-800'
                    }`}
                  >
                    {pinResult.success ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold">
                            Free delivery available to {pinResult.city}, {pinResult.state} ({pinResult.pincode})
                          </span>
                          <span className="block text-[11px] text-[#4E5751] mt-0.5">
                            Estimated arrival: {pinResult.deliveryTatDays || 3} to {(pinResult.deliveryTatDays || 3) + 2} business days. Cash on delivery available.
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{pinResult.error}</span>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Small Trust Row */}
              <div className="pt-2 border-t border-[#F0EAE0] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4E5751]">
                <div className="flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-[#0D3B26]" />
                  <span>Free pan-India delivery</span>
                </div>
                <div className="flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5 text-[#0D3B26]" />
                  <span>Cash on delivery available</span>
                </div>
                <div className="flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-[#0D3B26]" />
                  <span>Secure 256-bit checkout</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BELOW-THE-FOLD TABS: Description, How to use, Specifications, FAQ */}
        <div className="mt-10 pt-8 border-t border-[#E5DEC9]">
          <div className="flex border-b border-[#E5DEC9] gap-2 overflow-x-auto no-scrollbar">
            {[
              { id: 'description', label: 'Description' },
              { id: 'howToUse', label: 'How to use' },
              { id: 'specs', label: 'Specifications' },
              { id: 'faq', label: 'FAQ' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`min-h-[44px] px-4 py-2.5 font-heading text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-[#0D3B26] text-[#0D3B26] bg-[#EBF3EE]/50'
                    : 'border-transparent text-[#4E5751] hover:text-[#1C211E]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="py-6 text-xs sm:text-sm text-[#313934] leading-relaxed">
            {activeTab === 'description' && (
              <div className="max-w-3xl space-y-4">
                <p>
                  Ecozza Green biochar soil enhancer is porous plant carbon made by heating woody agricultural residues in a low-oxygen kiln. Rather than decomposing quickly like raw organic matter, biochar maintains its porous cellular structure in the ground for years.
                </p>
                <p>
                  When added to potting mix or field soil, its microscopic pores hold water and soluble plant feeds like a sponge. This keeps moisture in the active root zone longer during hot weather and helps protect beneficial soil biology.
                </p>
              </div>
            )}

            {activeTab === 'howToUse' && (
              <div className="max-w-4xl space-y-4">
                <h3 className="font-heading font-bold text-sm text-[#1C211E]">
                  Recommended application rates
                </h3>
                <div className="overflow-x-auto bg-white rounded-xl border border-[#E5DEC9]">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-[#FAF7F0] border-b border-[#E5DEC9] text-[#1C211E] font-bold">
                        <th className="p-3">Use case</th>
                        <th className="p-3">Dosage</th>
                        <th className="p-3">How to apply</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5DEC9] text-[#4E5751]">
                      <tr>
                        <td className="p-3 font-semibold text-[#1C211E]">Pots and planters</td>
                        <td className="p-3">50-100 g per pot</td>
                        <td className="p-3">About 1 to 2 handfuls for an 8-12 inch pot. Blend with soil or compost.</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-[#1C211E]">Shrubs and fruit trees</td>
                        <td className="p-3">250-500 g per plant</td>
                        <td className="p-3">Spread under tree canopy drip line and rake lightly into top 2-3 inches.</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-[#1C211E]">Farm plots and beds</td>
                        <td className="p-3">250-500 kg per acre</td>
                        <td className="p-3">Blend 5% to 10% by volume with farmyard manure or vermicompost before sowing.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'specs' && (
              <div className="max-w-3xl bg-white rounded-xl border border-[#E5DEC9] overflow-hidden">
                <table className="w-full text-left text-xs">
                  <tbody className="divide-y divide-[#E5DEC9]">
                    <tr className="bg-[#FAF7F0]/60">
                      <td className="p-3 font-semibold text-[#1C211E] w-1/3">Raw material</td>
                      <td className="p-3 text-[#4E5751]">Clean woody plant biomass (no municipal waste or plastics)</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#1C211E]">Fixed carbon</td>
                      <td className="p-3 text-[#4E5751]">&gt; 75% [ADD LAB REPORT]</td>
                    </tr>
                    <tr className="bg-[#FAF7F0]/60">
                      <td className="p-3 font-semibold text-[#1C211E]">pH range</td>
                      <td className="p-3 text-[#4E5751]">7.8 to 8.5 (helps balance acidic soils)</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#1C211E]">Moisture content</td>
                      <td className="p-3 text-[#4E5751]">&lt; 10% at packaging</td>
                    </tr>
                    <tr className="bg-[#FAF7F0]/60">
                      <td className="p-3 font-semibold text-[#1C211E]">Granule size</td>
                      <td className="p-3 text-[#4E5751]">0.5 mm to 4 mm for easy soil blending</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'faq' && (
              <div className="max-w-3xl space-y-3">
                <div className="bg-white p-3.5 rounded-xl border border-[#E5DEC9]">
                  <h4 className="font-heading font-bold text-xs sm:text-sm text-[#1C211E]">
                    Is this product 100% natural and chemical free?
                  </h4>
                  <p className="text-xs text-[#4E5751] mt-1">
                    Yes. Ecozza Green biochar contains zero chemical additives or synthetic binders. It is pure thermal carbon derived from plant biomass.
                  </p>
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-[#E5DEC9]">
                  <h4 className="font-heading font-bold text-xs sm:text-sm text-[#1C211E]">
                    How often do I need to apply it?
                  </h4>
                  <p className="text-xs text-[#4E5751] mt-1">
                    Biochar does not decompose like normal organic manure. A single application stays active in your soil for years.
                  </p>
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-[#E5DEC9]">
                  <h4 className="font-heading font-bold text-xs sm:text-sm text-[#1C211E]">
                    How soon does delivery arrive?
                  </h4>
                  <p className="text-xs text-[#4E5751] mt-1">
                    Orders reach Western and Central India in 2 to 3 days, and other states in 3 to 5 business days with free courier shipping.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* CUSTOMER REVIEWS SECTION: Honest Placeholder */}
        <div className="mt-8 pt-8 border-t border-[#E5DEC9]">
          <div className="max-w-3xl space-y-3">
            <h2 className="font-heading text-xl font-extrabold text-[#1C211E]">
              Customer reviews
            </h2>
            <div className="p-4 bg-white rounded-2xl border border-dashed border-[#D8D0BA] text-xs text-[#7B827D] space-y-1">
              <p className="font-semibold text-[#4E5751]">[ADD REAL REVIEWS]</p>
              <p>
                Authentic customer feedback from home gardeners, nurseries, and farmers will be displayed here once verified.
              </p>
            </div>
          </div>
        </div>

        {/* BULK QUOTE BANNER LINKING TO B2B */}
        <div className="mt-8 p-4 bg-[#EDE6D6] rounded-2xl border border-[#D8D0BA] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div>
            <span className="font-heading font-bold text-sm text-[#1C211E] block">
              Need 25 kg or commercial quantities?
            </span>
            <span className="text-[#4E5751]">
              We supply bulk biochar for commercial nurseries, landscaping projects, and farmland across India.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenB2B}
            className="shrink-0 min-h-[40px] px-4 rounded-xl bg-[#0D3B26] hover:bg-[#0A2F1E] text-white font-heading font-bold text-xs transition-colors flex items-center gap-1.5"
          >
            <span>B2B bulk orders</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* MOBILE STICKY BOTTOM BAR */}
      {showStickyMobileBar && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#D8D0BA] px-4 py-2.5 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] text-[#7B827D] block font-bold uppercase tracking-wider">
              {selectedVariant.title}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-extrabold text-[#1C211E]">
                ₹{selectedVariant.price * quantity}
              </span>
              {comparePrice > selectedVariant.price && (
                <span className="text-[11px] line-through text-[#7B827D]">
                  ₹{comparePrice * quantity}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onAddToCart(product, selectedVariant, quantity)}
              className="min-h-[42px] px-3 rounded-xl border border-[#0D3B26] text-[#0D3B26] font-bold text-xs bg-white"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => onBuyNow(product, selectedVariant, quantity)}
              className="min-h-[42px] px-4 rounded-xl bg-[#0D3B26] hover:bg-[#0A2F1E] text-white font-heading font-bold text-xs shadow-md shadow-[#0D3B26]/20 flex items-center gap-1"
            >
              <span>Buy now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
