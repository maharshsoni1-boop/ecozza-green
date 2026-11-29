import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Header, type AppView } from '@/components/Header'
import { HomePage } from '@/components/HomePage'
import { ProductPage } from '@/components/ProductPage'
import { CheckoutPage } from '@/components/CheckoutPage'
import { ConfirmationPage, type OrderConfirmationData } from '@/components/ConfirmationPage'
import { CheckoutDrawer, type CartItem } from '@/components/CheckoutDrawer'
import { B2BEnquiry } from '@/components/B2BEnquiry'
import { TrackOrder } from '@/components/TrackOrder'
import { AboutContact } from '@/components/AboutContact'
import { PolicyModal, type PolicyKey } from '@/components/PolicyModal'
import { Footer } from '@/components/Footer'
import { FloatingWhatsApp } from '@/components/FloatingWhatsApp'
import { BIOCHAR_PRODUCT, normalizeSingleProduct } from '@/lib/productData'
import type { Product, ProductVariant } from '@/components/ProductDetail'
import { apiUrl } from '@/lib/api'

type HomeSection = 'hero' | 'why-biochar' | 'how-to-apply'

const VIEW_TO_PATH: Record<AppView, string> = {
  home: '/',
  product: '/product/biochar-soil-enhancer',
  checkout: '/checkout',
  'order-confirmation': '/order-confirmation',
  b2b: '/b2b-bulk-order',
  track: '/track-order',
  about: '/about',
}

function parseRoute(pathname: string): {
  view: AppView
  section: HomeSection
} {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/why-biochar' || path === '/why') {
    return { view: 'home', section: 'why-biochar' }
  }
  if (path === '/how-to-apply' || path === '/how-to-use') {
    return { view: 'home', section: 'how-to-apply' }
  }
  if (path === '/b2b-bulk-order' || path === '/b2b') {
    return { view: 'b2b', section: 'hero' }
  }
  if (path === '/track-order' || path === '/track') {
    return { view: 'track', section: 'hero' }
  }
  if (path === '/about') {
    return { view: 'about', section: 'hero' }
  }
  if (path === '/checkout') {
    return { view: 'checkout', section: 'hero' }
  }
  if (path === '/order-confirmation') {
    return { view: 'order-confirmation', section: 'hero' }
  }
  if (path === '/product' || path.startsWith('/product/')) {
    return { view: 'product', section: 'hero' }
  }
  return { view: 'home', section: 'hero' }
}

export default function App() {
  const initialRoute =
    typeof window !== 'undefined'
      ? parseRoute(window.location.pathname)
      : { view: 'home' as AppView, section: 'hero' as HomeSection }

  const [activeView, setActiveView] = useState<AppView>(initialRoute.view)
  const [activeHomeSection, setActiveHomeSection] = useState<HomeSection>(initialRoute.section)
  const [product, setProduct] = useState<Product>(BIOCHAR_PRODUCT)
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    BIOCHAR_PRODUCT.variants[1] || BIOCHAR_PRODUCT.variants[0]
  )
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [activePolicy, setActivePolicy] = useState<PolicyKey | null>(null)
  const [confirmationData, setConfirmationData] = useState<OrderConfirmationData | null>(null)
  const [trackOrderNumber, setTrackOrderNumber] = useState<string>('')

  const skipPushRef = useRef(false)
  const pendingScrollRef = useRef<HomeSection | null>(
    initialRoute.view === 'home' && initialRoute.section !== 'hero'
      ? initialRoute.section
      : null
  )

  const scrollToSection = useCallback((section: HomeSection) => {
    if (section === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const target = document.getElementById(section)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  // Handle browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRoute(window.location.pathname)
      skipPushRef.current = true
      setActiveView(parsed.view)
      setActiveHomeSection(parsed.section)
      if (parsed.view === 'home') {
        pendingScrollRef.current = parsed.section
      }
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  // Sync URL with view changes
  useEffect(() => {
    if (skipPushRef.current) {
      skipPushRef.current = false
      return
    }
    const targetPath = VIEW_TO_PATH[activeView] || '/'
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath)
    }
  }, [activeView])

  // Perform deferred smooth scroll on home view
  useEffect(() => {
    if (activeView === 'home' && pendingScrollRef.current) {
      const target = pendingScrollRef.current
      pendingScrollRef.current = null
      requestAnimationFrame(() => {
        scrollToSection(target)
      })
    }
  }, [activeView, scrollToSection])

  // Track home sections in viewport
  useEffect(() => {
    if (activeView !== 'home' || typeof IntersectionObserver === 'undefined') return
    const ids: HomeSection[] = ['hero', 'why-biochar', 'how-to-apply']
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[]
    if (!elements.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target?.id) {
          setActiveHomeSection(visible.target.id as HomeSection)
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] }
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [activeView])

  // Fetch live product from server
  useEffect(() => {
    fetch(apiUrl('/api/products'))
      .then((res) => res.json())
      .then((json) => {
        if (json.data && json.data.length > 0) {
          const normalized = normalizeSingleProduct(json.data)
          setProduct(normalized)
          setSelectedVariant((prev) => {
            const match = normalized.variants.find(
              (v) => Math.abs(v.weightKg - prev.weightKg) < 0.05
            )
            return match || normalized.variants[1] || normalized.variants[0]
          })
        }
      })
      .catch(() => { })
  }, [])

  const upsertCartItem = (
    targetProduct: Product,
    variant: ProductVariant,
    quantity: number
  ) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.variantId === variant.id)
      if (existing) {
        return prev.map((item) =>
          item.variantId === variant.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }
      return [
        ...prev,
        {
          variantId: variant.id,
          productName: targetProduct.name,
          variantTitle: variant.title,
          price: variant.price,
          weightKg: variant.weightKg,
          quantity,
          image: variant.weightKg > 0.5 ? '/images/product-biochar.jpg' : '/images/biochar-soil-enhancer-front.jpg',
        },
      ]
    })
  }

  const handleAddToCart = (
    targetProduct: Product,
    variant: ProductVariant,
    quantity: number = 1
  ) => {
    upsertCartItem(targetProduct, variant, quantity)
    setIsCartOpen(true)
  }

  const handleBuyNow = (
    targetProduct: Product,
    variant: ProductVariant,
    quantity: number = 1
  ) => {
    upsertCartItem(targetProduct, variant, quantity)
    setIsCartOpen(false)
    setActiveView('checkout')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // "Buy Now" button in navigation opens the product page
  const handleHeaderBuyNow = () => {
    setActiveView('product')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const updateQuantity = (variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.variantId === variantId) {
            const newQty = item.quantity + delta
            return newQty > 0 ? { ...item, quantity: newQty } : null
          }
          return item
        })
        .filter(Boolean) as CartItem[]
    )
  }

  const navigateHomeSection = (section: HomeSection) => {
    setActiveHomeSection(section)
    if (activeView !== 'home') {
      pendingScrollRef.current = section
      setActiveView('home')
    } else {
      scrollToSection(section)
    }
  }

  const navigateView = (view: AppView) => {
    setActiveView(view)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const totalItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0)

  return (
    <div className="min-h-screen bg-[#FCFAF5] text-[#1A1F1C] flex flex-col font-sans selection:bg-[#0D3B26] selection:text-white">
      {/* Sticky Header with Route Awareness */}
      <Header
        activeView={activeView}
        activeHomeSection={activeHomeSection}
        cartCount={totalItemsCount}
        onOpenCart={() => setIsCartOpen(true)}
        onNavigateHomeSection={navigateHomeSection}
        onNavigateView={(view) => navigateView(view)}
        onBuyNow={handleHeaderBuyNow}
      />

      {/* Main Content Area Routing */}
      <main className="flex-1 w-full">
        {/* Route 1: / (Home - Information & Trust) */}
        {activeView === 'home' && (
          <HomePage
            onOpenProduct={() => navigateView('product')}
            onOpenB2B={() => navigateView('b2b')}
          />
        )}

        {/* Route 2: /product/biochar-soil-enhancer (Product Page) */}
        {activeView === 'product' && (
          <ProductPage
            product={product}
            selectedVariant={selectedVariant}
            onSelectVariant={setSelectedVariant}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onOpenB2B={() => navigateView('b2b')}
            onNavigateHome={() => navigateHomeSection('hero')}
          />
        )}

        {/* Route 3: /checkout (Checkout) */}
        {activeView === 'checkout' && (
          <CheckoutPage
            cart={cart}
            onUpdateQuantity={updateQuantity}
            onClearCart={() => setCart([])}
            onBackToShop={() => navigateView('product')}
            onOrderComplete={(orderData) => {
              setConfirmationData(orderData)
              setTrackOrderNumber(orderData.orderNumber)
              navigateView('order-confirmation')
            }}
          />
        )}

        {/* Route 4: /order-confirmation (Confirmation) */}
        {activeView === 'order-confirmation' && (
          <ConfirmationPage
            orderData={confirmationData}
            onTrackOrder={(orderNum) => {
              setTrackOrderNumber(orderNum)
              navigateView('track')
            }}
            onContinueShopping={() => navigateHomeSection('hero')}
          />
        )}

        {/* Route 5: /b2b-bulk-order (B2B Bulk Quote) */}
        {activeView === 'b2b' && <B2BEnquiry />}

        {/* Route 6: /track-order (Track Order) */}
        {activeView === 'track' && <TrackOrder initialOrderNumber={trackOrderNumber} />}

        {/* Route 7: /about (About Us) */}
        {activeView === 'about' && <AboutContact />}
      </main>

      <Footer
        onNavigateHomeSection={navigateHomeSection}
        onNavigateView={(view) => navigateView(view)}
        onOpenPolicy={setActivePolicy}
      />

      {/* Slide-over Cart Drawer */}
      <CheckoutDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={updateQuantity}
        onClearCart={() => setCart([])}
        onOpenFullCheckout={() => {
          setIsCartOpen(false)
          navigateView('checkout')
        }}
      />

      {/* Policy Modal */}
      <PolicyModal policyKey={activePolicy} onClose={() => setActivePolicy(null)} />

      {/* Floating WhatsApp Support Button */}
      {activeView !== 'checkout' && activeView !== 'order-confirmation' && <FloatingWhatsApp />}
    </div>
  )
}
