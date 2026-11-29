import React, { useState, useEffect } from 'react'
import {
  Search,
  Truck,
  CheckCircle2,
  Package,
  ExternalLink,
  AlertCircle,
  ClipboardCheck,
  Home,
} from 'lucide-react'
import { apiUrl } from '@/lib/api'

const TRACK_STEPS = [
  { label: 'Confirmed', icon: ClipboardCheck },
  { label: 'Packed', icon: Package },
  { label: 'Shipped', icon: Truck },
  { label: 'Delivered', icon: Home },
]

export function TrackOrder({ initialOrderNumber = '' }: { initialOrderNumber?: string }) {
  const [orderId, setOrderId] = useState(() => {
    if (initialOrderNumber) return initialOrderNumber
    try {
      const params = new URLSearchParams(window.location.search)
      return params.get('order') || ''
    } catch {
      return ''
    }
  })
  const [contactInput, setContactInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (initialOrderNumber && !result && !loading) {
      setOrderId(initialOrderNumber)
      fetch(apiUrl(`/api/track/${encodeURIComponent(initialOrderNumber.trim())}`))
        .then((res) => res.json())
        .then((json) => {
          if (json.success) setResult(json.data)
        })
        .catch(() => {})
    }
  }, [initialOrderNumber])

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault()
    const lookup = orderId.trim() || contactInput.trim()
    if (!lookup) {
      setError('Please enter your Order ID or registered phone / email.')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch(apiUrl(`/api/track/${encodeURIComponent(lookup)}`))
      const json = await res.json()
      if (json.success) {
        setResult(json.data)
      } else {
        setError(json.error || 'No matching order found. Please check your Order ID or phone number.')
      }
    } catch {
      setError('Unable to reach server. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  const getStepIndex = (order: any): number => {
    if (!order) return 0
    const status = (order.orderStatus || '').toUpperCase()
    if (status === 'DELIVERED') return 3
    if (status === 'SHIPPED') return 2
    if (status === 'PACKED') return 1
    return 0 // PLACED, PAID, CONFIRMED
  }

  const currentStepIdx = result ? getStepIndex(result) : 0

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#E5DEC9] shadow-lg shadow-[#0D3B26]/5">
        <div className="text-center max-w-lg mx-auto pb-8 border-b border-[#F0EAE0]">
          <div className="w-12 h-12 rounded-2xl bg-[#EBF3EE] border border-[#0D3B26]/15 flex items-center justify-center text-[#0D3B26] mx-auto mb-3">
            <Truck className="w-6 h-6" />
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#1C211E] tracking-tight">
            Track your order
          </h1>
          <p className="text-sm text-[#4E5751] mt-1.5">
            Enter your order ID (e.g. <span className="font-mono text-[#0D3B26] font-semibold">EG-ORD-10001</span>) and your phone or email to check live dispatch progress.
          </p>

          <form onSubmit={handleTrack} className="mt-6 space-y-3 text-left">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="track-order-id" className="text-xs font-bold text-[#1C211E] block mb-1.5">
                  Order ID
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-[#7B827D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="track-order-id"
                    type="text"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    placeholder="e.g. EG-ORD-10001"
                    className="w-full min-h-[44px] pl-10 pr-3.5 text-sm rounded-xl border border-[#D8D0BA] bg-[#FAF7F0] text-[#1C211E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D3B26] font-medium"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="track-contact" className="text-xs font-bold text-[#1C211E] block mb-1.5">
                  Phone or email
                </label>
                <input
                  id="track-contact"
                  type="text"
                  value={contactInput}
                  onChange={(e) => setContactInput(e.target.value)}
                  placeholder="10 digit phone or email"
                  className="w-full min-h-[44px] px-3.5 text-sm rounded-xl border border-[#D8D0BA] bg-[#FAF7F0] text-[#1C211E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D3B26] font-medium"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[46px] rounded-xl bg-[#0D3B26] hover:bg-[#0A2F1E] disabled:opacity-60 text-white font-heading font-bold text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0D3B26]"
            >
              {loading ? 'Searching order...' : 'Track order'}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2 text-left">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Visual Status Stepper (Always previewed cleanly when result loads) */}
        {result && (
          <div className="mt-8 space-y-6">
            {/* Order Summary Strip */}
            <div className="flex flex-wrap items-center justify-between p-4 rounded-2xl bg-[#FAF7F0] border border-[#E5DEC9] gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#4E5751]">
                  Order ID
                </span>
                <div className="text-lg font-extrabold text-[#1C211E] font-mono">
                  {result.orderNumber}
                </div>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#4E5751]">
                  Order Date
                </span>
                <div className="text-sm font-semibold text-[#1C211E]">
                  {new Date(result.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </div>
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#4E5751]">
                  Total Amount
                </span>
                <div className="text-lg font-extrabold text-[#0D3B26]">
                  ₹{result.totalAmount}
                </div>
              </div>
            </div>

            {/* 4-Stage Visual Status Stepper */}
            <div className="py-4 px-2 sm:px-4">
              <div className="relative flex justify-between items-start">
                <div className="absolute top-[20px] left-[24px] right-[24px] h-1 bg-[#E5DEC9] -translate-y-1/2 z-0 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#0D3B26] transition-all duration-500 rounded-full"
                    style={{
                      width: `${Math.max(0, (currentStepIdx / (TRACK_STEPS.length - 1)) * 100)}%`,
                    }}
                  />
                </div>

                {TRACK_STEPS.map((st, idx) => {
                  const Icon = st.icon
                  const isPassed = idx <= currentStepIdx
                  const isCurrent = idx === currentStepIdx
                  return (
                    <div key={st.label} className="relative z-10 flex flex-col items-center text-center w-1/4">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                          isPassed
                            ? 'bg-[#0D3B26] text-white shadow-md shadow-[#0D3B26]/25'
                            : 'bg-white border-2 border-[#D8D0BA] text-[#7B827D]'
                        }`}
                      >
                        {isPassed && idx < currentStepIdx ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <Icon className="w-4 h-4" />
                        )}
                      </div>
                      <span
                        className={`text-xs font-bold mt-2 ${
                          isCurrent
                            ? 'text-[#0D3B26]'
                            : isPassed
                            ? 'text-[#1C211E]'
                            : 'text-[#7B827D]'
                        }`}
                      >
                        {st.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Courier Dispatch Link */}
            {result.trackingNumber && (
              <div className="p-4 rounded-2xl bg-[#EBF3EE] border border-[#0D3B26]/20 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-bold text-[#0D3B26] block">
                    Dispatched via {result.carrierName || 'Courier Partner'}
                  </span>
                  <span className="font-mono text-[#313934]">
                    AWB: {result.trackingNumber}
                  </span>
                </div>
                {result.trackingUrl && (
                  <a
                    href={result.trackingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 bg-[#0D3B26] text-white px-3.5 py-2 rounded-xl font-bold hover:bg-[#0A2F1E] transition-colors"
                  >
                    <span>Live Courier Tracking</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}

            {/* Items Summary */}
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#4E5751] mb-3">
                Items in this Shipment
              </h2>
              <div className="divide-y divide-[#F0EAE0] rounded-2xl border border-[#E5DEC9] overflow-hidden">
                {result.items.map((it: any) => (
                  <div
                    key={it.id}
                    className="p-3.5 flex justify-between items-center text-xs sm:text-sm bg-white"
                  >
                    <div>
                      <span className="font-bold text-[#1C211E] block">{it.productName}</span>
                      <span className="text-[#4E5751]">
                        {it.variantTitle} × {it.quantity}
                      </span>
                    </div>
                    <span className="font-bold text-[#1C211E]">₹{it.totalPrice}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
