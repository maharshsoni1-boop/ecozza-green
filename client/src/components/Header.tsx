import React, { useState } from 'react'
import { Menu, X, ShoppingBag, Lock } from 'lucide-react'

export type AppView =
  | 'home'
  | 'product'
  | 'checkout'
  | 'order-confirmation'
  | 'b2b'
  | 'track'
  | 'about'

interface HeaderProps {
  activeView: AppView
  activeHomeSection: 'hero' | 'why-biochar' | 'how-to-apply'
  cartCount: number
  onNavigateHomeSection: (section: 'hero' | 'why-biochar' | 'how-to-apply') => void
  onNavigateView: (view: AppView) => void
  onBuyNow: () => void
  onOpenCart: () => void
}

export function Header({
  activeView,
  activeHomeSection,
  cartCount,
  onNavigateHomeSection,
  onNavigateView,
  onBuyNow,
  onOpenCart,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleHomeSection = (section: 'hero' | 'why-biochar' | 'how-to-apply') => {
    setMobileMenuOpen(false)
    onNavigateHomeSection(section)
  }

  const handleView = (view: AppView) => {
    setMobileMenuOpen(false)
    onNavigateView(view)
  }

  const navLinkClass = (isActive: boolean) =>
    `px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B26] ${
      isActive
        ? 'text-[#0D3B26] font-semibold bg-[#0D3B26]/8'
        : 'text-[#313934] hover:text-[#0D3B26] hover:bg-[#0D3B26]/5'
    }`

  // Minimal header for checkout and order confirmation
  if (activeView === 'checkout' || activeView === 'order-confirmation') {
    return (
      <header className="sticky top-0 z-40 bg-[#FAF7F0]/95 backdrop-blur-md border-b border-[#E5DEC9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault()
              handleHomeSection('hero')
            }}
            className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B26]"
            aria-label="Ecozza Green Home"
          >
            <img
              src="/logo.png"
              alt="Ecozza Green logo"
              className="h-10 sm:h-12 w-auto object-contain shrink-0"
            />
            <div className="leading-tight">
              <span className="font-heading text-[15px] sm:text-xl font-extrabold tracking-tight text-[#0D3B26] block whitespace-nowrap">
                Ecozza <span className="text-[#236B43]">Green</span>
              </span>
              <span className="hidden sm:block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7C5338]">
                Regenerative soil carbon
              </span>
            </div>
          </a>

          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0D3B26] bg-[#EBF3EE] px-3.5 py-1.5 rounded-full border border-[#0D3B26]/15">
            <Lock className="w-4 h-4 text-[#0D3B26]" />
            <span>Secure checkout</span>
          </div>
        </div>
      </header>
    )
  }

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F0]/95 backdrop-blur-md border-b border-[#E5DEC9]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-2 sm:gap-3">
        {/* Logo (always links to Home, slightly bigger) */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault()
            handleHomeSection('hero')
          }}
          className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B26]"
          aria-label="Ecozza Green Home"
        >
          <img
            src="/logo.png"
            alt="Ecozza Green logo"
            className="h-10 sm:h-12 w-auto object-contain shrink-0"
          />
          <div className="leading-tight">
            <span className="font-heading text-[15px] sm:text-xl font-extrabold tracking-tight text-[#0D3B26] block whitespace-nowrap">
              Ecozza <span className="text-[#236B43]">Green</span>
            </span>
            <span className="hidden sm:block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7C5338]">
              Regenerative soil carbon
            </span>
          </div>
        </a>

        {/* Desktop Navigation in requested order */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1 xl:gap-2"
        >
          <button
            type="button"
            onClick={() => handleHomeSection('hero')}
            className={navLinkClass(activeView === 'home' && activeHomeSection === 'hero')}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleHomeSection('why-biochar')}
            className={navLinkClass(activeView === 'home' && activeHomeSection === 'why-biochar')}
          >
            Why Biochar
          </button>
          <button
            type="button"
            onClick={() => handleHomeSection('how-to-apply')}
            className={navLinkClass(activeView === 'home' && activeHomeSection === 'how-to-apply')}
          >
            How to Apply
          </button>
          <button
            type="button"
            onClick={() => handleView('b2b')}
            className={navLinkClass(activeView === 'b2b')}
          >
            B2B Bulk Order
          </button>
          <button
            type="button"
            onClick={() => handleView('track')}
            className={navLinkClass(activeView === 'track')}
          >
            Track Order
          </button>
          <button
            type="button"
            onClick={() => handleView('about')}
            className={navLinkClass(activeView === 'about')}
          >
            About Us
          </button>
        </nav>

        {/* Right Actions: Buy Now + Cart always visible outside mobile hamburger */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false)
              onBuyNow()
            }}
            className="min-h-[40px] sm:min-h-[42px] px-3.5 sm:px-5 rounded-xl bg-[#0D3B26] hover:bg-[#0A2F1E] text-white font-heading font-bold text-xs sm:text-sm shadow-sm shadow-[#0D3B26]/20 transition-all active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0D3B26]"
          >
            Buy Now
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false)
              onOpenCart()
            }}
            aria-label={`Open shopping cart (${cartCount} ${cartCount === 1 ? 'item' : 'items'})`}
            className="relative min-h-[40px] sm:min-h-[42px] min-w-[40px] px-2 sm:px-2.5 rounded-xl border border-[#D8D0BA] bg-white hover:bg-[#F2ECE0] text-[#1C211E] flex items-center justify-center gap-1 sm:gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B26]"
          >
            <ShoppingBag className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px] text-[#0D3B26]" />
            <span className="sr-only">Cart</span>
            <span
              className={`min-w-[18px] sm:min-w-[20px] h-[18px] sm:h-5 px-1 sm:px-1.5 rounded-full text-[10px] sm:text-[11px] font-bold flex items-center justify-center ${
                cartCount > 0
                  ? 'bg-[#0D3B26] text-white'
                  : 'bg-[#EDE6D6] text-[#4E5751]'
              }`}
            >
              {cartCount}
            </span>
          </button>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden min-h-[40px] sm:min-h-[42px] min-w-[40px] sm:min-w-[42px] rounded-xl border border-[#D8D0BA] bg-white hover:bg-[#F2ECE0] text-[#1C211E] flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3B26]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden bg-[#FAF7F0] border-b border-[#E5DEC9] shadow-lg px-4 py-4 space-y-1.5"
        >
          {[
            {
              label: 'Home',
              active: activeView === 'home' && activeHomeSection === 'hero',
              action: () => handleHomeSection('hero'),
            },
            {
              label: 'Why Biochar',
              active: activeView === 'home' && activeHomeSection === 'why-biochar',
              action: () => handleHomeSection('why-biochar'),
            },
            {
              label: 'How to Apply',
              active: activeView === 'home' && activeHomeSection === 'how-to-apply',
              action: () => handleHomeSection('how-to-apply'),
            },
            {
              label: 'B2B Bulk Order',
              active: activeView === 'b2b',
              action: () => handleView('b2b'),
            },
            {
              label: 'Track Order',
              active: activeView === 'track',
              action: () => handleView('track'),
            },
            {
              label: 'About Us',
              active: activeView === 'about',
              action: () => handleView('about'),
            },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className={`w-full min-h-[44px] px-3.5 rounded-xl text-left text-sm font-medium flex items-center justify-between transition-colors ${
                item.active
                  ? 'bg-[#0D3B26] text-white font-semibold'
                  : 'text-[#1C211E] hover:bg-[#EDE6D6]'
              }`}
            >
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      )}
    </header>
  )
}
