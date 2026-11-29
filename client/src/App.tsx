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
    <div className="min-h-screen bg-slate-50/50 text-slate-900 flex flex-col font-sans">
      {/* Top Banner */}
      <div className="bg-emerald-950 text-emerald-200 text-xs py-2 px-4 text-center font-medium flex items-center justify-center gap-2">
        <Leaf className="w-3.5 h-3.5 text-emerald-400" />
        <span>FCO Compliant 100% Organic Soil Carbon | Pan-India Doorstep Delivery</span>
      </div>

      {/* PWA Install Notification Banner */}
      {showInstallPrompt && (
        <div className="bg-emerald-900 text-white px-4 py-2 flex items-center justify-between text-xs border-b border-emerald-800 shadow-sm animate-in fade-in duration-300">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Install <strong>Ecozza Green App</strong> for quick access, offline tracking &amp; smooth checkout.</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleInstallApp}
              className="bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-bold px-3 py-1 rounded-full text-xs shadow-xs transition"
            >
              Install App
            </button>
            <button
              onClick={() => setShowInstallPrompt(false)}
              className="text-emerald-300 hover:text-white p-1"
              aria-label="Dismiss banner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Brand */}
          <button
            onClick={() => {
              setActiveTab('shop')
              setSelectedProduct(null)
            }}
            className="flex items-center gap-3 text-left"
          >
            <img
              src="/logo.png"
              alt="Ecozza Green"
              className="h-10 w-auto object-contain"
              onError={(e) => {
                // Fallback to icon if logo is not loaded
                (e.target as HTMLElement).style.display = 'none'
              }}
            />
            <div>
              <span className="text-xl font-black tracking-tight text-emerald-950 flex items-center gap-1">
                Ecozza <span className="text-emerald-600 font-extrabold">Green</span>
              </span>
              <p className="text-[10px] text-slate-500 tracking-wider font-semibold uppercase -mt-1">
                Regenerative Soil Carbon
              </p>
            </div>
          </button>

          {/* Navigation Links (Note: Direct admin button removed as requested) */}
          <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold text-slate-700">
            <button
              onClick={() => {
                setActiveTab('shop')
                setSelectedProduct(null)
              }}
              className={`hover:text-emerald-700 transition ${activeTab === 'shop' && !selectedProduct ? 'text-emerald-800 font-bold' : ''}`}
            >
              Shop Biochar
            </button>
            <button
              onClick={() => {
                setActiveTab('how-to-use')
                setSelectedProduct(null)
              }}
              className={`flex items-center gap-1 hover:text-emerald-700 transition ${activeTab === 'how-to-use' ? 'text-emerald-800 font-bold' : ''}`}
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
              How to Apply
            </button>
            <button
              onClick={() => {
                setActiveTab('b2b')
                setSelectedProduct(null)
              }}
              className={`flex items-center gap-1 hover:text-emerald-700 transition ${activeTab === 'b2b' ? 'text-emerald-800 font-bold' : ''}`}
            >
              <Building2 className="w-3.5 h-3.5 text-emerald-600" />
              B2B Bulk Quotes
            </button>
            <button
              onClick={() => {
                setActiveTab('track')
                setSelectedProduct(null)
              }}
              className={`flex items-center gap-1 hover:text-emerald-700 transition ${activeTab === 'track' ? 'text-emerald-800 font-bold' : ''}`}
            >
              <Truck className="w-3.5 h-3.5 text-emerald-600" />
              Track Order
            </button>
            <button
              onClick={() => {
                setActiveTab('why')
                setSelectedProduct(null)
              }}
              className={`hover:text-emerald-700 transition ${activeTab === 'why' ? 'text-emerald-800 font-bold' : ''}`}
            >
              Why Biochar?
            </button>
            <button
              onClick={() => {
                setActiveTab('about')
                setSelectedProduct(null)
              }}
              className={`hover:text-emerald-700 transition ${activeTab === 'about' ? 'text-emerald-800 font-bold' : ''}`}
            >
              About Us
            </button>
          </nav>

          {/* Cart & Mobile Hamburger */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Button
              onClick={() => {
                setActiveTab('checkout')
                setSelectedProduct(null)
                setIsMobileMenuOpen(false)
              }}
              className="relative bg-emerald-700 hover:bg-emerald-800 text-white shadow-md shadow-emerald-700/20 font-bold text-xs"
            >
              <ShoppingBag className="w-4 h-4 mr-1 sm:mr-2" />
              <span>Checkout</span>
              {totalItemsCount > 0 && (
                <span className="ml-1 sm:ml-1.5 px-1.5 py-0.5 text-[10px] sm:text-xs font-bold bg-emerald-950 text-white rounded-full">
                  {totalItemsCount}
                </span>
              )}
            </Button>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition border border-slate-200"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5 text-emerald-800" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-emerald-100 shadow-xl px-4 py-4 space-y-2 animate-in slide-in-from-top-2 duration-200">
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-700">
              <button
                onClick={() => {
                  setActiveTab('shop')
                  setSelectedProduct(null)
                  setIsMobileMenuOpen(false)
                }}
                className={`p-2.5 rounded-lg text-left flex items-center gap-2 ${activeTab === 'shop' && !selectedProduct ? 'bg-emerald-50 text-emerald-900 font-bold' : 'hover:bg-slate-50'}`}
              >
                <Home className="w-4 h-4 text-emerald-600" />
                <span>Shop Biochar</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('track')
                  setSelectedProduct(null)
                  setIsMobileMenuOpen(false)
                }}
                className={`p-2.5 rounded-lg text-left flex items-center gap-2 ${activeTab === 'track' ? 'bg-emerald-50 text-emerald-900 font-bold' : 'hover:bg-slate-50'}`}
              >
                <Truck className="w-4 h-4 text-emerald-600" />
                <span>Track Order</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('how-to-use')
                  setSelectedProduct(null)
                  setIsMobileMenuOpen(false)
                }}
                className={`p-2.5 rounded-lg text-left flex items-center gap-2 ${activeTab === 'how-to-use' ? 'bg-emerald-50 text-emerald-900 font-bold' : 'hover:bg-slate-50'}`}
              >
                <BookOpen className="w-4 h-4 text-emerald-600" />
                <span>How to Apply</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('b2b')
                  setSelectedProduct(null)
                  setIsMobileMenuOpen(false)
                }}
                className={`p-2.5 rounded-lg text-left flex items-center gap-2 ${activeTab === 'b2b' ? 'bg-emerald-50 text-emerald-900 font-bold' : 'hover:bg-slate-50'}`}
              >
                <Building2 className="w-4 h-4 text-emerald-600" />
                <span>B2B Bulk Quotes</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('why')
                  setSelectedProduct(null)
                  setIsMobileMenuOpen(false)
                }}
                className={`p-2.5 rounded-lg text-left flex items-center gap-2 ${activeTab === 'why' ? 'bg-emerald-50 text-emerald-900 font-bold' : 'hover:bg-slate-50'}`}
              >
                <Leaf className="w-4 h-4 text-emerald-600" />
                <span>Why Biochar?</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('about')
                  setSelectedProduct(null)
                  setIsMobileMenuOpen(false)
                }}
                className={`p-2.5 rounded-lg text-left flex items-center gap-2 ${activeTab === 'about' ? 'bg-emerald-50 text-emerald-900 font-bold' : 'hover:bg-slate-50'}`}
              >
                <Info className="w-4 h-4 text-emerald-600" />
                <span>About Us</span>
              </button>
            </div>

            {deferredPrompt && (
              <button
                onClick={handleInstallApp}
                className="w-full mt-2 py-2 bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs"
              >
                <Download className="w-4 h-4" /> Install Ecozza App to Device
              </button>
            )}
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full pb-20 lg:pb-8">
        {/* TAB 1: SHOP STOREFRONT */}
        {activeTab === 'shop' && (
          selectedProduct ? (
            <ProductDetail
              product={selectedProduct}
              onBack={() => setSelectedProduct(null)}
              onAddToCart={(prod, variant, qty) => addToCart(prod, variant, qty)}
              onBuyNow={(prod, variant, qty) => {
                addToCart(prod, variant, qty)
                setActiveTab('checkout')
                setSelectedProduct(null)
              }}
              onSelectProduct={(p) => setSelectedProduct(p)}
              onOpenB2B={() => {
                setSelectedProduct(null)
                setActiveTab('b2b')
              }}
              allProducts={products}
            />
          ) : (
            <div className="space-y-12">
              {/* Product Catalog Grid */}
              <section id="products-grid">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
                  <div>
                    <Badge variant="secondary" className="mb-2 text-emerald-800 bg-emerald-100">
                      Certified Soil Conditioner
                    </Badge>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                      Ecozza Soil Care
                    </h2>
                    <p className="text-slate-600 text-sm mt-1">
                      Click the product to check live stock, usage guide, and delivery availability for your pincode.
                    </p>
                  </div>
                  <span className="text-xs text-slate-500 font-medium">
                    Showing {products.length} {products.length === 1 ? 'product' : 'products'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {products.map((product) => {
                    const currentVariant = selectedVariants[product.id] || product.variants[0]
                    return (
                      <Card
                        key={product.id}
                        className="overflow-hidden border border-emerald-100/80 hover:shadow-xl hover:border-emerald-300 transition-all duration-300 flex flex-col justify-between group bg-white"
                      >
                        <div>
                          {/* Image with Click to Detail */}
                          <div
                            onClick={() => setSelectedProduct(product)}
                            className="relative h-56 bg-slate-100 overflow-hidden cursor-pointer"
                          >
                            <img
                              src={product.imagesList?.[0] || '/images/product-biochar.jpg'}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/images/product-biochar.jpg'
                              }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                            <div className="flex justify-between items-start absolute top-3 left-3 right-3 z-10">
                              <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-400/30 backdrop-blur-md">
                                {product.category}
                              </span>
                              <span className="text-[11px] font-semibold text-white bg-black/50 px-2 py-0.5 rounded-full backdrop-blur-md flex items-center gap-1 border border-white/20">
                                <CheckCircle2 className="w-3 h-3 text-emerald-400" /> 500 g Pouch
                              </span>
                            </div>
                            <div className="absolute bottom-3 left-4 right-4 z-10">
                              <h3 className="text-lg font-bold text-white leading-tight drop-shadow-md group-hover:text-emerald-300 transition-colors">
                                {product.name}
                              </h3>
                            </div>
                          </div>

                          <CardHeader
                            onClick={() => setSelectedProduct(product)}
                            className="pb-3 pt-4 cursor-pointer"
                          >
                            <CardDescription className="text-slate-600 text-xs line-clamp-2">
                              {product.shortDescription}
                            </CardDescription>
                          </CardHeader>

                          <CardContent className="space-y-4 pt-0">
                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                                  Choose Pack Size
                                </label>
                                {currentVariant?.stockQuantity !== undefined && (
                                  <span
                                    className={`text-[11px] font-bold flex items-center gap-1 ${currentVariant.stockQuantity <= 20
                                        ? 'text-amber-700'
                                        : 'text-emerald-700'
                                      }`}
                                  >
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full ${currentVariant.stockQuantity <= 20
                                          ? 'bg-amber-500'
                                          : 'bg-emerald-500'
                                        }`}
                                    />
                                    {currentVariant.stockQuantity <= 20
                                      ? `Only ${currentVariant.stockQuantity} left`
                                      : `${currentVariant.stockQuantity} in stock`}
                                  </span>
                                )}
                              </div>
                              <div className="grid grid-cols-3 gap-2">
                                {product.variants.map((v) => {
                                  const isSelected = currentVariant?.id === v.id
                                  return (
                                    <button
                                      key={v.id}
                                      onClick={() =>
                                        setSelectedVariants((prev) => ({ ...prev, [product.id]: v }))
                                      }
                                      className={`text-xs py-1.5 px-2 rounded-lg border font-medium transition ${isSelected
                                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold shadow-sm'
                                          : 'border-slate-200 text-slate-700 hover:border-slate-300'
                                        }`}
                                    >
                                      {v.title}
                                    </button>
                                  )
                                })}
                              </div>
                            </div>

                            <div className="flex items-baseline gap-2 pt-1">
                              <span className="text-2xl font-black text-slate-900">
                                ₹{currentVariant?.price || 0}
                              </span>
                              {currentVariant?.compareAtPrice && (
                                <span className="text-sm line-through text-slate-400">
                                  ₹{currentVariant.compareAtPrice}
                                </span>
                              )}
                              <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded ml-auto">
                                Free Delivery
                              </span>
                            </div>
                          </CardContent>
                        </div>

                        <CardFooter className="pt-2 pb-5 border-t border-slate-100 flex gap-2">
                          <Button
                            variant="outline"
                            onClick={() => setSelectedProduct(product)}
                            className="w-1/2 border-emerald-600/70 text-emerald-800 hover:bg-emerald-50 font-bold text-xs"
                          >
                            View Details
                          </Button>
                          <Button
                            onClick={() => addToCart(product, currentVariant)}
                            className="w-1/2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs transition"
                          >
                            <ShoppingBag className="w-3.5 h-3.5 mr-1.5" />
                            Add to Cart
                          </Button>
                        </CardFooter>
                      </Card>
                    )
                  })}
                </div>
              </section>
            </div>
          )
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
