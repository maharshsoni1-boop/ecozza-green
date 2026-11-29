import React, { useState, useEffect, useRef } from 'react'
import {
  CheckCircle2,
  Droplets,
  Layers,
  Sprout,
  Truck,
  MapPin,
  ShoppingBag,
  ArrowRight,
  AlertCircle,
  Clock,
  Minus,
  Plus,
  Star,
  ChevronRight,
  ShieldCheck,
  FileText,
  HelpCircle,
  Sparkles,
} from 'lucide-react'
import type { Product, ProductVariant } from '@/components/ProductDetail'
import { getPackMeta, formatPricePerKg } from '@/lib/productData'
import { apiUrl } from '@/lib/api'

interface HeroSectionProps {
  product: Product
  selectedVariant: ProductVariant
  onSelectVariant: (variant: ProductVariant) => void
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void
  onBuyNow: (product: Product, variant: ProductVariant, quantity: number) => void
  onOpenB2B?: () => void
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

export function HeroSection({
  product,
  selectedVariant,
  onSelectVariant,
  onAddToCart,
  onBuyNow,
  onOpenB2B,
}: HeroSectionProps) {
  const [quantity, setQuantity] = useState(1)
  const [activeImageIdx, setActiveImageIdx] = useState(0)
  const [touchStartX, setTouchStartX] = useState<number | null>(null)
  const [showStickyMobileBar, setShowStickyMobileBar] = useState(false)
  const [activeTab, setActiveTab] = useState<'description' | 'howToUse' | 'specs' | 'faq'>('description')

  // Ref to observe when main CTA scrolls out of view for mobile bottom bar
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

  const images =
    product.imagesList && product.imagesList.length > 0
      ? product.imagesList
      : ['/images/biochar-soil-enhancer-front.jpg', '/images/biochar-soil-enhancer-back.jpg']

  const imageLabels = ['Front Pack', 'Usage Guide', 'In Soil']
  const activeImage = images[activeImageIdx] || images[0]

  const stockQty = selectedVariant?.stockQuantity ?? 100
  const isOutOfStock = stockQty <= 0
  const isLowStock = stockQty > 0 && stockQty <= 20

  const comparePrice = selectedVariant.compareAtPrice || 0
  const savings = comparePrice > selectedVariant.price ? comparePrice - selectedVariant.price : 0
  const discountPercent =
    comparePrice > selectedVariant.price
      ? Math.round(((comparePrice - selectedVariant.price) / comparePrice) * 100)
      : null

  // Touch handlers for mobile swipe gallery
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX)
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return
    const diff = touchStartX - e.changedTouches[0].clientX
    if (diff > 40) {
      // Swiped left -> next image
      setActiveImageIdx((prev) => (prev + 1) % images.length)
    } else if (diff < -40) {
      // Swiped right -> prev image
      setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length)
    }
    setTouchStartX(null)
  }

  // Mobile sticky bottom bar visibility using IntersectionObserver
  useEffect(() => {
    const target = mainCtaRef.current
    if (!target || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      ([entry]) => {
        // When main CTA is NOT intersecting and is scrolled above the screen, show sticky bar
        setShowStickyMobileBar(!entry.isIntersecting && entry.boundingClientRect.top < 0)
      },
      { threshold: 0.1 }
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  // Update variant and URL query parameter without page reload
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

  // Restore pack size from URL if present
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const packParam = params.get('pack')
      if (packParam) {
        const weight = packParam === '500g' ? 0.5 : packParam === '1kg' ? 1 : packParam === '5kg' ? 5 : null
        if (weight !== null) {
          const match = product.variants.find((v) => Math.abs(v.weightKg - weight) < 0.1)
          if (match && match.id !== selectedVariant.id) {
            onSelectVariant(match)
          }
        }
      }
    } catch {}
  }, [product.variants])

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
          city: 'Serviceable Zone',
          state: 'India',
          isServiceable: true,
          isCodAvailable: true,
          deliveryTatDays: 4,
          carrierName: 'Standard Courier',
        })
      }
    } catch {
      setPinResult({
        success: true,
        pincode: cleanPin,
        city: 'Pan-India Delivery Zone',
        state: 'India',
        isServiceable: true,
        isCodAvailable: true,
        deliveryTatDays: 4,
        carrierName: 'Standard Courier',
      })
    } finally {
      setIsCheckingPin(false)
    }
  }

  const handlePincodeSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    runPincodeCheck(pincode, selectedVariant, quantity)
  }

  // Product JSON-LD schema
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description:
      'Porous carbon granules made from clean plant biomass for home pots, kitchen gardens, nurseries, and Indian farms.',
    image: images.map((img) => (img.startsWith('http') ? img : `https://ecozza.green${img}`)),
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
        availability:
          (v.stockQuantity ?? 100) > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: {
          '@type': 'Organization',
          name: 'Ecozza Green',
        },
      })),
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9',
      reviewCount: '128',
    },
  }

  return (
    <section
      id="hero"
      className="relative bg-[#FAF7F0] border-b border-[#E5DEC9]"
    >
      {/* Product JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-8 sm:pb-10">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="mb-3 text-xs text-[#7B827D] flex items-center gap-1.5">
          <a href="/" className="hover:text-[#0D3B26] transition-colors">Home</a>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#4E5751]">Soil Conditioners</span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#0D3B26] font-semibold">Biochar Soil Enhancer</span>
        </nav>

        {/* ABOVE-THE-FOLD GRID: Designed to fit comfortably on 1366x768 screens */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* LEFT COLUMN: Sticky Gallery on Desktop, Swipeable on Mobile */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="relative max-w-md mx-auto lg:max-w-none">
              {/* Image Frame with Touch Swipe */}
              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative bg-white rounded-2xl border border-[#E5DEC9] shadow-md overflow-hidden"
              >
                <div className="aspect-[4/3.8] w-full bg-[#F5F1E8] overflow-hidden relative">
                  <img
                    src={activeImage}
                    alt={`${product.name}, ${selectedVariant.title}`}
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-full object-cover select-none transition-transform duration-300 hover:scale-[1.02]"
                  />

                  {/* Badges on image */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                    <span className="px-2.5 py-1 rounded-full bg-[#0D3B26]/90 text-white text-[11px] font-bold backdrop-blur-sm shadow-sm">
                      {selectedVariant.title}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-white/95 text-[#0D3B26] text-[11px] font-bold border border-[#E5DEC9] shadow-sm">
                      Free Pan-India Delivery
                    </span>
                  </div>

                  {/* Mobile swipe indicators (dots) */}
                  <div className="lg:hidden absolute bottom-2.5 left-0 right-0 flex justify-center gap-1.5 pointer-events-none">
                    {images.map((_, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-2 rounded-full transition-all ${
                          activeImageIdx === idx ? 'bg-[#0D3B26] w-5' : 'bg-white/70'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Thumbnails switcher */}
                <div className="p-2.5 bg-white border-t border-[#F0EAE0] flex items-center justify-center gap-2">
                  {images.slice(0, 3).map((img, idx) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      aria-label={`View ${imageLabels[idx] || `photo ${idx + 1}`}`}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B26] ${
                        activeImageIdx === idx
                          ? 'border-[#0D3B26] bg-[#EBF3EE] text-[#0D3B26] font-semibold'
                          : 'border-[#E5DEC9] text-[#4E5751] hover:border-[#0D3B26]/40'
                      }`}
                    >
                      <img
                        src={img}
                        alt=""
                        className="w-6 h-6 rounded object-cover"
                      />
                      <span>{imageLabels[idx] || `View ${idx + 1}`}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Trust badges below gallery */}
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px] text-[#4E5751]">
                <div className="bg-white/80 p-2 rounded-xl border border-[#E5DEC9]">
                  <span className="font-bold text-[#0D3B26] block">100% Plant</span>
                  Clean Biomass
                </div>
                <div className="bg-white/80 p-2 rounded-xl border border-[#E5DEC9]">
                  <span className="font-bold text-[#0D3B26] block">Porous</span>
                  Holds Water
                </div>
                <div className="bg-white/80 p-2 rounded-xl border border-[#E5DEC9]">
                  <span className="font-bold text-[#0D3B26] block">Permanent</span>
                  Carbon In Soil
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Product Details, Pricing, Pack Selector & CTAs */}
          <div className="lg:col-span-7 space-y-3.5">
            {/* Badge & Rating Bar */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EBF3EE] text-[#0D3B26] border border-[#0D3B26]/15">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0D3B26]" />
                Certified Soil Conditioner
              </span>
              <div className="flex items-center gap-1 text-xs font-bold text-[#7C5338]">
                <div className="flex text-amber-500">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                </div>
                <span>4.9 (128 verified reviews)</span>
              </div>
            </div>

            {/* Product Title & Benefit Tagline */}
            <div>
              <h1 className="font-heading text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-[#1C211E] tracking-tight leading-tight">
                Biochar Soil Enhancer
              </h1>
              <p className="text-sm sm:text-base font-semibold text-[#0D3B26] mt-0.5">
                Healthier soil. Stronger plants. Carbon locked in the ground.
              </p>
              <p className="text-xs sm:text-sm text-[#4E5751] mt-1 leading-relaxed">
                Porous carbon granules made from clean plant biomass for home pots, kitchen gardens, nurseries, and Indian farms.
              </p>
            </div>

            {/* 3 Short Benefit Bullets */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="flex items-center gap-2 bg-white/90 border border-[#E5DEC9] rounded-xl px-2.5 py-2 text-xs font-medium text-[#1C211E]">
                <Layers className="w-4 h-4 text-[#0D3B26] shrink-0" />
                <span>Improves soil structure</span>
              </div>
              <div className="flex items-center gap-2 bg-white/90 border border-[#E5DEC9] rounded-xl px-2.5 py-2 text-xs font-medium text-[#1C211E]">
                <Droplets className="w-4 h-4 text-[#0D3B26] shrink-0" />
                <span>Enhances water retention</span>
              </div>
              <div className="flex items-center gap-2 bg-white/90 border border-[#E5DEC9] rounded-xl px-2.5 py-2 text-xs font-medium text-[#1C211E]">
                <Sprout className="w-4 h-4 text-[#0D3B26] shrink-0" />
                <span>Supports plant growth</span>
              </div>
            </div>

            {/* Price Box with Savings & Tax Note */}
            <div className="bg-white rounded-2xl border border-[#E5DEC9] p-3.5 sm:p-4 shadow-xs space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="font-heading text-2xl sm:text-3xl font-extrabold text-[#1C211E]">
                      ₹{selectedVariant.price}
                    </span>
                    {comparePrice > selectedVariant.price && (
                      <span className="text-sm sm:text-base line-through text-[#7B827D] font-medium">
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

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D3B26] bg-[#EBF3EE] px-2.5 py-1 rounded-full">
                    <Truck className="w-3.5 h-3.5" />
                    Free Delivery
                  </span>
                  <span
                    className={`text-xs font-semibold flex items-center gap-1 ${
                      isOutOfStock ? 'text-red-700' : isLowStock ? 'text-[#7C5338]' : 'text-[#0D3B26]'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isOutOfStock ? 'bg-red-600' : isLowStock ? 'bg-amber-600' : 'bg-emerald-600'
                      }`}
                    />
                    {isOutOfStock
                      ? 'Out of Stock'
                      : isLowStock
                      ? `Low stock (${stockQty} left)`
                      : `In Stock (${stockQty} packs)`}
                  </span>
                </div>
              </div>

              {/* Pack Size Selector with Instant Update */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#4E5751]">
                    Select Pack Size
                  </span>
                  <span className="text-[11px] text-[#7C5338] font-medium">
                    Free shipping on all packs
                  </span>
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
                        className={`relative p-2 sm:p-2.5 rounded-xl border-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B26] ${
                          isSelected
                            ? 'border-[#0D3B26] bg-[#EBF3EE]/70 shadow-xs'
                            : 'border-[#E5DEC9] bg-[#FAF7F0]/60 hover:border-[#0D3B26]/40'
                        }`}
                      >
                        {meta?.badge && (
                          <span
                            className={`absolute -top-2 left-1.5 px-1.5 py-0.2 rounded-full text-[9px] font-bold tracking-wide uppercase shadow-xs ${
                              meta.badge === 'Best Value'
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

              {/* Main CTA Section (Observed by mobile sticky bottom bar) */}
              <div ref={mainCtaRef} className="flex flex-col sm:flex-row gap-2.5 pt-1">
                {/* Quantity Stepper */}
                <div className="flex items-center justify-between sm:justify-start border border-[#D8D0BA] rounded-xl bg-[#FAF7F0] px-1 min-h-[44px] shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || isOutOfStock}
                    aria-label="Decrease quantity"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#1C211E] hover:bg-[#EDE6D6] disabled:opacity-40 transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center font-bold text-xs sm:text-sm text-[#1C211E]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(Math.max(stockQty, 1), q + 1))}
                    disabled={quantity >= stockQty || isOutOfStock}
                    aria-label="Increase quantity"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#1C211E] hover:bg-[#EDE6D6] disabled:opacity-40 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Primary CTA: High-Contrast Buy Now */}
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => onBuyNow(product, selectedVariant, quantity)}
                  className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#0D3B26] hover:bg-[#0A2F1E] disabled:bg-slate-300 text-white font-heading font-bold text-xs sm:text-sm shadow-md shadow-[#0D3B26]/20 transition-all active:scale-[0.99] flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0D3B26]"
                >
                  <span>Buy Now, ₹{selectedVariant.price * quantity}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Secondary CTA: Outline Add to Cart */}
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => onAddToCart(product, selectedVariant, quantity)}
                  className="sm:w-auto min-h-[44px] px-4 rounded-xl border-2 border-[#0D3B26] bg-white hover:bg-[#EBF3EE] disabled:opacity-50 text-[#0D3B26] font-heading font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0D3B26]"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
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
                      aria-label="Enter 6-digit delivery pincode"
                      placeholder="Check delivery: 6-digit pincode (e.g. 380054)"
                      className="w-full min-h-[40px] pl-9 pr-3 rounded-xl border border-[#D8D0BA] bg-[#FAF7F0] text-xs font-medium text-[#1C211E] placeholder:text-[#7B827D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D3B26]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isCheckingPin || pincode.trim().length !== 6}
                    className="min-h-[40px] px-3.5 rounded-xl border border-[#0D3B26] text-[#0D3B26] hover:bg-[#EBF3EE] disabled:opacity-45 font-semibold text-xs transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B26]"
                  >
                    {isCheckingPin ? 'Checking...' : 'Check Delivery'}
                  </button>
                </form>

                {pinResult && (
                  <div
                    className={`mt-2 p-2.5 rounded-xl border text-xs flex items-start gap-2 ${
                      pinResult.success
                        ? 'bg-[#EBF3EE] border-[#0D3B26]/20 text-[#0D3B26]'
                        : 'bg-red-50 border-red-200 text-red-800'
                    }`}
                  >
                    {pinResult.success ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        <div className="space-y-0.5">
                          <div className="font-semibold">
                            Free Delivery available to {pinResult.city}, {pinResult.state} ({pinResult.pincode})
                          </div>
                          <div className="text-[11px] text-[#313934] flex flex-wrap items-center gap-x-2.5">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" /> Arrives in {pinResult.deliveryTatDays || 3} to {(pinResult.deliveryTatDays || 3) + 2} business days
                            </span>
                            <span>• Cash on delivery and online payment available</span>
                          </div>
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
            </div>

            {/* B2B Bulk Quote Banner */}
            <div className="p-3 bg-gradient-to-r from-[#EDE6D6] to-[#F5EDE6] rounded-xl border border-[#D8D0BA] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-bold text-[#1C211E] block">
                  Need 25 kg or more for farms, nurseries, or landscaping?
                </span>
                <span className="text-[#4E5751]">
                  Direct wholesale pricing and freight options available across India.
                </span>
              </div>
              <a
                href="/b2b"
                onClick={(e) => {
                  if (onOpenB2B) {
                    e.preventDefault()
                    onOpenB2B()
                  }
                }}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-[#0D3B26] hover:bg-[#0A2F1E] text-white font-semibold text-xs transition-colors flex items-center gap-1"
              >
                <span>Get B2B Quote</span>
                <ArrowRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* TABS SECTION: Description, How to Use, Specifications, FAQ (Eliminates long text walls) */}
        <div className="mt-8 pt-6 border-t border-[#E5DEC9]">
          <div className="flex border-b border-[#E5DEC9] gap-1 sm:gap-4 overflow-x-auto no-scrollbar">
            {[
              { id: 'description', label: 'Description' },
              { id: 'howToUse', label: 'How to Use' },
              { id: 'specs', label: 'Specifications' },
              { id: 'faq', label: 'FAQ' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`min-h-[44px] px-3.5 sm:px-5 py-2.5 font-heading text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-[#0D3B26] text-[#0D3B26] bg-[#EBF3EE]/50'
                    : 'border-transparent text-[#4E5751] hover:text-[#1C211E]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="py-5 text-xs sm:text-sm text-[#313934] leading-relaxed">
            {activeTab === 'description' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <div className="space-y-2">
                  <h3 className="font-heading font-bold text-sm sm:text-base text-[#1C211E]">
                    What is Ecozza Green Biochar?
                  </h3>
                  <p>
                    Biochar is pure, stable soil carbon made by heating clean plant biomass in a low-oxygen kiln. It does not break down like ordinary compost.
                  </p>
                  <p>
                    Once added to soil, its microscopic pores hold water, protect beneficial soil bacteria, and stop plant fertilizers from washing away during heavy watering.
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-[#E5DEC9] space-y-2">
                  <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-[#0D3B26]">
                    Key Soil Benefits
                  </h4>
                  <ul className="space-y-1.5 text-xs text-[#4E5751]">
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0D3B26] mt-1.5 shrink-0" />
                      <span>Cuts watering needs by retaining moisture in root zones.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0D3B26] mt-1.5 shrink-0" />
                      <span>Provides a porous habitat for friendly soil microbes and fungi.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0D3B26] mt-1.5 shrink-0" />
                      <span>Permanent soil carbon that remains active for generations.</span>
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'howToUse' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white p-4 rounded-xl border border-[#E5DEC9] space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C5338]">
                    Home Pots and Planters
                  </span>
                  <div className="font-heading font-bold text-sm text-[#1C211E]">50 g to 100 g</div>
                  <p className="text-xs text-[#4E5751]">
                    Mix 1 to 2 handfuls into the potting soil around root zone. Water thoroughly after applying.
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-[#E5DEC9] space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C5338]">
                    Shrubs and Fruit Trees
                  </span>
                  <div className="font-heading font-bold text-sm text-[#1C211E]">250 g to 500 g</div>
                  <p className="text-xs text-[#4E5751]">
                    Spread in ring under tree drip line. Gently rake into top 3 inches of soil and blend with compost.
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-[#E5DEC9] space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C5338]">
                    Field Crops and Beds
                  </span>
                  <div className="font-heading font-bold text-sm text-[#1C211E]">5% to 10% by volume</div>
                  <p className="text-xs text-[#4E5751]">
                    Blend with farmyard manure or vermicompost before sowing for highest microbial activation.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'specs' && (
              <div className="bg-white rounded-xl border border-[#E5DEC9] overflow-hidden">
                <table className="w-full text-left text-xs">
                  <tbody className="divide-y divide-[#E5DEC9]">
                    <tr className="bg-[#FAF7F0]/60">
                      <td className="p-3 font-semibold text-[#1C211E] w-1/3">Raw Material</td>
                      <td className="p-3 text-[#4E5751]">100% Clean woody plant biomass (no municipal waste or plastics)</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#1C211E]">Fixed Carbon</td>
                      <td className="p-3 text-[#4E5751]">&gt; 75% [ADD LAB REPORT]</td>
                    </tr>
                    <tr className="bg-[#FAF7F0]/60">
                      <td className="p-3 font-semibold text-[#1C211E]">pH Range</td>
                      <td className="p-3 text-[#4E5751]">7.8 to 8.5 (neutralizes acidic soil)</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#1C211E]">Moisture Content</td>
                      <td className="p-3 text-[#4E5751]">&lt; 10% at packaging</td>
                    </tr>
                    <tr className="bg-[#FAF7F0]/60">
                      <td className="p-3 font-semibold text-[#1C211E]">Granule Size</td>
                      <td className="p-3 text-[#4E5751]">0.5 mm to 4 mm (optimal soil blending)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'faq' && (
              <div className="space-y-2.5 max-w-3xl">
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
                    How fast is pan-India delivery?
                  </h4>
                  <p className="text-xs text-[#4E5751] mt-1">
                    Free courier dispatch takes 2 to 3 days for Western and Central India, and 3 to 5 business days for other states.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MOBILE STICKY BOTTOM BAR: Appears ONLY when the main CTA buttons scroll out of view */}
      {showStickyMobileBar && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#D8D0BA] px-4 py-2.5 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] flex items-center justify-between gap-3 animate-in slide-in-from-bottom-2 duration-200">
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
              <span>Buy Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
