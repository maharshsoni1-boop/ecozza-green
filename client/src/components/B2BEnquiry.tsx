import React, { useState } from 'react'
import {
  Building2,
  CheckCircle2,
  AlertCircle,
  Send,
  Clock,
  Truck,
  Layers,
  BadgeIndianRupee,
  FileText,
  Sprout,
  Trees,
  Flower2,
} from 'lucide-react'
import { apiUrl } from '@/lib/api'

type UsageType = 'farm' | 'nursery' | 'landscaping'

const USAGE_OPTIONS: { value: UsageType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: 'farm', label: 'Farm', icon: Sprout },
  { value: 'nursery', label: 'Nursery', icon: Flower2 },
  { value: 'landscaping', label: 'Landscaping', icon: Trees },
]

const BULK_BENEFITS = [
  {
    icon: BadgeIndianRupee,
    title: 'Direct bulk pricing',
    description: 'Tiered factory-direct rates for 50 kg, 500 kg, and multi-tonne orders.',
  },
  {
    icon: Layers,
    title: 'Uniform granule sizing',
    description: 'Cleanly screened biochar granules for easy soil mixing and field spreading.',
  },
  {
    icon: Truck,
    title: 'Pan-India freight dispatch',
    description: 'Available in 25 kg sacks or jumbo bulk bags arranged to your farm or nursery gate.',
  },
  {
    icon: FileText,
    title: 'GST tax invoice',
    description: 'Complete GST billing support for agricultural businesses, nurseries, and landscapers.',
  },
]

export function B2BEnquiry() {
  const [formData, setFormData] = useState({
    name: '',
    companyName: '',
    phone: '',
    locationCity: '',
    locationState: 'Gujarat',
    quantityText: '',
    usageType: 'farm' as UsageType,
    message: '',
  })

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const payload = {
        name: formData.name,
        companyName: formData.companyName,
        phone: formData.phone,
        locationCity: formData.locationCity,
        locationState: formData.locationState || 'India',
        quantityText: formData.quantityText,
        cropType: `Usage: ${formData.usageType.charAt(0).toUpperCase() + formData.usageType.slice(1)}`,
        message: formData.message,
      }

      const res = await fetch(apiUrl('/api/enquiries'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (json.success) {
        setSuccess(json.data)
      } else {
        setError(json.error || 'Failed to submit quote enquiry.')
      }
    } catch {
      setError('Unable to reach server. Please try again or reach us on WhatsApp.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="max-w-xl mx-auto py-8 px-4">
        <div className="bg-white rounded-3xl p-8 border border-[#E5DEC9] shadow-lg text-center space-y-5">
          <div className="w-16 h-16 bg-[#EBF3EE] text-[#0D3B26] rounded-2xl flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="font-heading text-2xl font-extrabold text-[#1C211E]">
              Bulk Quote Request Received
            </h2>
            <p className="text-sm text-[#4E5751] leading-relaxed">
              Thank you, <strong className="text-[#1C211E]">{success.name}</strong>. We have logged your requirement for{' '}
              <strong className="text-[#0D3B26]">{success.quantityText}</strong>. We reply within 24 hours.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FAF7F0] border border-[#E5DEC9] text-xs font-mono text-[#1C211E]">
            Enquiry Reference ID: {success.id}
          </div>
          <button
            type="button"
            onClick={() => {
              setSuccess(null)
              setFormData({
                name: '',
                companyName: '',
                phone: '',
                locationCity: '',
                locationState: 'Gujarat',
                quantityText: '',
                usageType: 'farm',
                message: '',
              })
            }}
            className="min-h-[44px] px-6 rounded-xl bg-[#0D3B26] hover:bg-[#0A2F1E] text-white font-heading font-bold text-sm transition-colors"
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Column: Bulk Benefits & Reassurance */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#EBF3EE] text-[#0D3B26] border border-[#0D3B26]/15">
              <Building2 className="w-3.5 h-3.5" />
              B2B and commercial supply
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#1C211E] tracking-tight leading-tight">
              Bulk biochar orders for farms, nurseries and landscapers
            </h1>
            <p className="text-sm sm:text-base text-[#4E5751] leading-relaxed">
              Need larger quantities beyond our retail packs? Share your requirement below for custom bulk pricing and freight coordination.
            </p>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F5EDE6] border border-[#7C5338]/20 text-xs sm:text-sm font-bold text-[#7C5338]">
              <Clock className="w-4 h-4 shrink-0" />
              <span>We reply within 24 hours</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
            {BULK_BENEFITS.map((benefit) => {
              const Icon = benefit.icon
              return (
                <div
                  key={benefit.title}
                  className="bg-white rounded-2xl border border-[#E5DEC9] p-4 flex items-start gap-3.5 shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#EBF3EE] text-[#0D3B26] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-heading font-bold text-sm text-[#1C211E]">
                      {benefit.title}
                    </h2>
                    <p className="text-xs text-[#4E5751] mt-0.5 leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Right Column: Clean Bulk Quote Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#E5DEC9] shadow-lg shadow-[#0D3B26]/5">
          <div className="pb-5 border-b border-[#F0EAE0] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-xl font-bold text-[#1C211E]">
                Request a bulk quote
              </h2>
              <p className="text-xs text-[#4E5751] mt-0.5">
                Tell us your quantity and location. We reply within 24 hours.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="b2b-name"
                  className="text-xs font-bold text-[#1C211E] block mb-1.5"
                >
                  Your name *
                </label>
                <input
                  id="b2b-name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Ramesh Patel"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D8D0BA] bg-[#FAF7F0] text-sm text-[#1C211E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D3B26]"
                />
              </div>

              <div>
                <label
                  htmlFor="b2b-company"
                  className="text-xs font-bold text-[#1C211E] block mb-1.5"
                >
                  Company / Farm / Nursery Name
                </label>
                <input
                  id="b2b-company"
                  type="text"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  placeholder="e.g. Green Valley Nursery"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D8D0BA] bg-[#FAF7F0] text-sm text-[#1C211E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D3B26]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="b2b-phone"
                  className="text-xs font-bold text-[#1C211E] block mb-1.5"
                >
                  Phone / WhatsApp Number *
                </label>
                <input
                  id="b2b-phone"
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="e.g. 7778028946"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D8D0BA] bg-[#FAF7F0] text-sm text-[#1C211E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D3B26]"
                />
              </div>

              <div>
                <label
                  htmlFor="b2b-city"
                  className="text-xs font-bold text-[#1C211E] block mb-1.5"
                >
                  City / District *
                </label>
                <input
                  id="b2b-city"
                  type="text"
                  required
                  value={formData.locationCity}
                  onChange={(e) => setFormData({ ...formData, locationCity: e.target.value })}
                  placeholder="e.g. Ahmedabad, Pune"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D8D0BA] bg-[#FAF7F0] text-sm text-[#1C211E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D3B26]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="b2b-state"
                  className="text-xs font-bold text-[#1C211E] block mb-1.5"
                >
                  State *
                </label>
                <input
                  id="b2b-state"
                  type="text"
                  required
                  value={formData.locationState}
                  onChange={(e) => setFormData({ ...formData, locationState: e.target.value })}
                  placeholder="e.g. Gujarat"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D8D0BA] bg-[#FAF7F0] text-sm text-[#1C211E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D3B26]"
                />
              </div>

              <div>
                <label
                  htmlFor="b2b-qty"
                  className="text-xs font-bold text-[#1C211E] block mb-1.5"
                >
                  Quantity Needed *
                </label>
                <input
                  id="b2b-qty"
                  type="text"
                  required
                  value={formData.quantityText}
                  onChange={(e) => setFormData({ ...formData, quantityText: e.target.value })}
                  placeholder="e.g. 200 kg, 1 Tonne, 50 bags"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D8D0BA] bg-[#FAF7F0] text-sm text-[#1C211E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D3B26]"
                />
              </div>
            </div>

            {/* Usage Type Selector: Farm / Nursery / Landscaping */}
            <div>
              <span className="text-xs font-bold text-[#1C211E] block mb-2">
                Usage Type *
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {USAGE_OPTIONS.map((opt) => {
                  const Icon = opt.icon
                  const isActive = formData.usageType === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, usageType: opt.value })}
                      aria-pressed={isActive}
                      className={`min-h-[46px] px-3 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B26] ${
                        isActive
                          ? 'border-[#0D3B26] bg-[#EBF3EE] text-[#0D3B26] font-bold'
                          : 'border-[#E5DEC9] bg-[#FAF7F0] text-[#4E5751] hover:border-[#0D3B26]/40'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{opt.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="b2b-message"
                className="text-xs font-bold text-[#1C211E] block mb-1.5"
              >
                Message (Optional)
              </label>
              <textarea
                id="b2b-message"
                rows={3}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Share your crop, soil condition, or delivery timeline..."
                className="w-full p-3.5 rounded-xl border border-[#D8D0BA] bg-[#FAF7F0] text-sm text-[#1C211E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D3B26]"
              />
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] rounded-xl bg-[#0D3B26] hover:bg-[#0A2F1E] disabled:opacity-60 text-white font-heading font-bold text-sm shadow-md shadow-[#0D3B26]/20 transition-all flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0D3B26]"
              >
                <Send className="w-4 h-4" />
                <span>{loading ? 'Sending Request...' : 'Request Bulk Quote'}</span>
              </button>
              <p className="text-center text-xs text-[#4E5751]">
                We reply within 24 hours on WhatsApp or phone.
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
