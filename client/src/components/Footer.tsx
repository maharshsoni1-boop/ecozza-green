import React from 'react'
import { MapPin, PhoneCall, Mail, MessageCircle, ExternalLink } from 'lucide-react'
import type { PolicyKey } from '@/components/PolicyModal'
import type { AppView } from '@/components/Header'

const CURRENT_YEAR = new Date().getFullYear()

interface FooterProps {
  onNavigateHomeSection: (section: 'hero' | 'why-biochar' | 'how-to-apply') => void
  onNavigateView: (view: AppView) => void
  onOpenPolicy: (policy: PolicyKey) => void
}

export function Footer({
  onNavigateHomeSection,
  onNavigateView,
  onOpenPolicy,
}: FooterProps) {
  return (
    <footer className="bg-[#0D281B] text-[#E5DEC9] pt-14 pb-10 border-t border-[#183E2B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-white/10">
          {/* Brand & Address */}
          <div className="space-y-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault()
                onNavigateHomeSection('hero')
              }}
              className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-lg"
            >
              <img
                src="/logo.png"
                alt="Ecozza Green logo"
                loading="lazy"
                className="h-10 w-auto object-contain bg-white/95 rounded-lg p-1"
              />
              <div>
                <span className="font-heading text-lg font-extrabold text-white block leading-tight">
                  Ecozza Green
                </span>
                <span className="text-[10px] uppercase tracking-widest text-[#D2B47A] font-semibold">
                  Regenerative soil carbon
                </span>
              </div>
            </a>
            <p className="text-xs text-[#C7D3CB] leading-relaxed">
              Carbon-rich granular biochar soil conditioner crafted in India for home gardens, nurseries, and farms.
            </p>
            <div className="flex items-start gap-2 text-xs text-[#C7D3CB]">
              <MapPin className="w-4 h-4 text-[#D2B47A] shrink-0 mt-0.5" />
              <span>
                Ecozza Green, Ahmedabad, Gujarat, India{' '}
                <span className="text-[#9CB0A3]">[Replace with full street address]</span>
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div className="space-y-3">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-white">
              Explore
            </h3>
            <ul className="space-y-2 text-xs text-[#C7D3CB]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHomeSection('hero')}
                  className="hover:text-white transition-colors"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateView('product')}
                  className="hover:text-white transition-colors"
                >
                  Shop biochar
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHomeSection('why-biochar')}
                  className="hover:text-white transition-colors"
                >
                  Why biochar
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHomeSection('how-to-apply')}
                  className="hover:text-white transition-colors"
                >
                  How to apply
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateView('b2b')}
                  className="hover:text-white transition-colors"
                >
                  B2B bulk orders
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateView('track')}
                  className="hover:text-white transition-colors"
                >
                  Track order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateView('about')}
                  className="hover:text-white transition-colors"
                >
                  About us
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & WhatsApp */}
          <div className="space-y-3">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-white">
              Contact and WhatsApp
            </h3>
            <ul className="space-y-2.5 text-xs text-[#C7D3CB]">
              <li className="flex items-center gap-2">
                <PhoneCall className="w-3.5 h-3.5 text-[#D2B47A] shrink-0" />
                <a href="tel:+917778028946" className="hover:text-white transition-colors">
                  +91 77780 28946
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#D2B47A] shrink-0" />
                <a href="mailto:ecozzagreen@gmail.com" className="hover:text-white transition-colors">
                  ecozzagreen@gmail.com
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/917778028946?text=Hello%20Ecozza%20Green,%20I%20would%20like%20to%20know%20more%20about%20Biochar%20Soil%20Enhancer."
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#1A4D34] hover:bg-[#226143] text-white font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-300" />
                  <span>Chat on WhatsApp</span>
                  <ExternalLink className="w-3 h-3 opacity-80" />
                </a>
              </li>
            </ul>

            <div className="pt-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9CB0A3] mb-2">
                Social links (placeholder URLs)
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <a
                  href="#instagram-placeholder"
                  onClick={(e) => e.preventDefault()}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[#E5DEC9] transition-colors"
                >
                  Instagram
                </a>
                <a
                  href="#youtube-placeholder"
                  onClick={(e) => e.preventDefault()}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[#E5DEC9] transition-colors"
                >
                  YouTube
                </a>
                <a
                  href="#facebook-placeholder"
                  onClick={(e) => e.preventDefault()}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[#E5DEC9] transition-colors"
                >
                  Facebook
                </a>
              </div>
            </div>
          </div>

          {/* Policies */}
          <div className="space-y-3">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-white">
              Policies
            </h3>
            <ul className="space-y-2 text-xs text-[#C7D3CB]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('privacy')}
                  className="hover:text-white transition-colors"
                >
                  Privacy policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('terms')}
                  className="hover:text-white transition-colors"
                >
                  Terms and conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('shipping')}
                  className="hover:text-white transition-colors"
                >
                  Shipping policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('returns')}
                  className="hover:text-white transition-colors"
                >
                  Returns and refunds
                </button>
              </li>
            </ul>
            <p className="text-[11px] text-[#9CB0A3] pt-1 leading-relaxed">
              Soil conditioner meant to support soil structure and water retention.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#9CB0A3]">
          <span>© {CURRENT_YEAR} Ecozza Green. All rights reserved.</span>
          <span>Made in India • Free pan-India delivery</span>
        </div>
      </div>
    </footer>
  )
}
