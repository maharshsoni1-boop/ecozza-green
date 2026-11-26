
import React, { useState, useEffect, useRef } from 'react'
import {
  ShoppingBag,
  CheckCircle2,
  Leaf,
  TrendingDown,
  PhoneCall,
  Truck,
  Building2,
  FileText,
  Info,
  BookOpen,
  Menu,
  X,
  Smartphone,
  Download,
  Home,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

import { TrackOrder } from '@/components/TrackOrder'
import { B2BEnquiry } from '@/components/B2BEnquiry'
import { WhyBiochar } from '@/components/WhyBiochar'
import { HowToUse } from '@/components/HowToUse'
import { AboutContact } from '@/components/AboutContact'
import { PolicyModal, type PolicyKey } from '@/components/PolicyModal'
import { CheckoutDrawer, type CartItem } from '@/components/CheckoutDrawer'
import { CheckoutPage } from '@/components/CheckoutPage'
import { ProductDetail, type Product, type ProductVariant } from '@/components/ProductDetail'

const MOCK_PRODUCTS: Product[] = [
  {
    id: 'prod-biochar-soil-enhancer',
    name: 'Biochar Soil Enhancer',
    slug: 'biochar-soil-enhancer',
    category: 'Soil Conditioner',
    tagline: 'A Carbon-Rich Soil Amendment for Healthier, Resilient Soil',
    shortDescription:
      'Improves soil structure, enhances water retention, and supports healthy plant growth. Ideal for home gardens, potted plants & urban gardening.',
    description: `### Biochar Soil Enhancer — Carbon-Rich Soil Amendment
A carbon-rich, porous soil amendment that improves soil properties and creates a better growing environment for plants.

#### Key Benefits:
- **Improves Soil Structure:** Micro-porous carbon granules aerate soil and prevent compaction.
- **Enhances Water & Nutrient Retention:** Holds moisture and nutrients in the root zone for longer.
- **Supports Healthy Plant Growth:** Ideal for Potted Plants, Kitchen & Terrace Gardens, Nursery Seedlings, and Flowering Plants.

#### How to Use:
1. **Add Water:** Take the required quantity of granules in a container and add water.
2. **Mix Well:** Stir thoroughly to make a free-flowing mixture (slurry).
3. **Apply Near Roots:** Apply the mixture gently around the root zone of the plant.`,
    hsnCode: '31059090',
    gstRatePercentage: 5,
    scoopSizeGrams: 50,
    dosePerPotGrams: 100,
    dosePerTreeGrams: 500,
    imagesList: [
      '/images/biochar-soil-enhancer-front.jpg',
      '/images/biochar-soil-enhancer-back.jpg',
    ],
    variants: [
      {
        id: 'v-bse-500g',
        title: '500 g Pouch',
        weightKg: 0.5,
        price: 199,
        compareAtPrice: 249,
        stockQuantity: 150,
        sku: 'EG-BSE-500G',
      },
    ],
  },
]

import { apiUrl } from '@/lib/api'

type AppTab = 'shop' | 'how-to-use' | 'track' | 'b2b' | 'why' | 'about' | 'checkout'

const TAB_TO_PATH: Record<AppTab, string> = {
  shop: '/',
  'how-to-use': '/how-to-apply',
  track: '/track',
  b2b: '/b2b',
  why: '/why-biochar',
  about: '/about',
  checkout: '/checkout',
}

const PATH_TO_TAB: Record<string, AppTab> = {
  '/': 'shop',
  '/shop': 'shop',
  '/how-to-apply': 'how-to-use',
  '/how-to-use': 'how-to-use',
  '/track': 'track',
  '/b2b': 'b2b',
  '/why-biochar': 'why',
  '/why': 'why',
  '/about': 'about',
  '/checkout': 'checkout',
}

function getInitialTabFromUrl(): AppTab {
  if (typeof window === 'undefined') return 'shop'
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  if (path.startsWith('/product/')) return 'shop'
  return PATH_TO_TAB[path] || 'shop'
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(getInitialTabFromUrl)
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(() => {
    if (typeof window === 'undefined') return null
    const path = window.location.pathname.replace(/\/+$/, '')
    if (!path.startsWith('/product/')) return null
    const slug = decodeURIComponent(path.replace('/product/', ''))
    return MOCK_PRODUCTS.find((p) => p.slug === slug || p.id === slug) || null
  })
  const [selectedVariants, setSelectedVariants] = useState<Record<string, ProductVariant>>({})
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [activePolicy, setActivePolicy] = useState<PolicyKey | null>(null)
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [showInstallPrompt, setShowInstallPrompt] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const skipPushRef = useRef(false)

  // Sync browser back/forward navigation with state
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.replace(/\/+$/, '') || '/'
      skipPushRef.current = true
      if (path.startsWith('/product/')) {
        const slug = decodeURIComponent(path.replace('/product/', ''))
        const matched = products.find((p) => p.slug === slug || p.id === slug) || null
        setActiveTab('shop')
        setSelectedProduct(matched)
      } else {
        setActiveTab(PATH_TO_TAB[path] || 'shop')
        setSelectedProduct(null)
      }
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [products])

  // Sync state changes to browser URL
  useEffect(() => {
    if (skipPushRef.current) {
      skipPushRef.current = false
      return
    }
    const targetPath =
      activeTab === 'shop' && selectedProduct
        ? `/product/${encodeURIComponent(selectedProduct.slug || selectedProduct.id)}`
        : TAB_TO_PATH[activeTab]
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath)
    }
  }, [activeTab, selectedProduct])

  // Listen for PWA Install Prompt
  useEffect(() => {
    const handleBeforeInstall = (e: any) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setShowInstallPrompt(true)
    }
    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
  }, [])

  const handleInstallApp = async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') {
      setShowInstallPrompt(false)
    }
    setDeferredPrompt(null)
  }

  // Fetch real products from server
  useEffect(() => {
    fetch(apiUrl('/api/products'))
      .then((res) => res.json())
      .then((json) => {
        if (json.data && json.data.length > 0) {
          setProducts(json.data)
          const path = window.location.pathname.replace(/\/+$/, '')
          if (path.startsWith('/product/')) {
            const slug = decodeURIComponent(path.replace('/product/', ''))
            const matched = json.data.find((p: Product) => p.slug === slug || p.id === slug)
            if (matched) setSelectedProduct(matched)
          }
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const initialMap: Record<string, ProductVariant> = {}
    products.forEach((p) => {
      if (p.variants && p.variants.length > 0) {
        initialMap[p.id] = p.variants[0]
      }
    })
    setSelectedVariants(initialMap)
  }, [products])

  const addToCart = (product: Product, customVariant?: ProductVariant, quantity: number = 1) => {
    const variant = customVariant || selectedVariants[product.id] || product.variants[0]
    if (!variant) return

    setCart((prev) => {
      const existing = prev.find((item) => item.variantId === variant.id)
      if (existing) {
        return prev.map((item) =>
          item.variantId === variant.id ? { ...item, quantity: item.quantity + quantity } : item
        )
      }
      return [
        ...prev,
        {
          variantId: variant.id,
          productName: product.name,
          variantTitle: variant.title,
          price: variant.price,
          weightKg: variant.weightKg,
          quantity,
          image: product.imagesList?.[0] || '/images/product-biochar.jpg',
        },
      ]
    })
    setIsCheckoutOpen(true)
  }

  const addRecommendedToCart = (title: string, weightKg: number, price: number) => {
    const matchedProduct = products.find((p) => p.variants && p.variants.some((v) => Math.abs(v.weightKg - weightKg) < 0.5)) || products[0]
    const matchedVariant = matchedProduct?.variants.find((v) => Math.abs(v.weightKg - weightKg) < 0.5) || matchedProduct?.variants[0]
    const variantId = matchedVariant ? matchedVariant.id : `rec-${Date.now()}`

    setCart((prev) => {
      const existing = prev.find((item) => item.productName === title)
      if (existing) {
        return prev.map((item) =>
          item.productName === title ? { ...item, quantity: item.quantity + 1 } : item
        )
      }
      return [
        ...prev,
        {
          variantId,
          productName: title,
          variantTitle: matchedVariant ? matchedVariant.title : `${weightKg} kg Pack`,
          price: matchedVariant ? matchedVariant.price : price,
          weightKg,
          quantity: 1,
          image: matchedProduct?.imagesList?.[0] || '/images/product-biochar.jpg',
        },
      ]
    })
    setIsCheckoutOpen(true)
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

  const totalItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0)

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 flex flex-col font-sans">
      {/* Top Banner */}
      <div className="bg-emerald-950 text-emerald-200 text-xs py-2 px-4 text-center font-medium flex items-center justify-center gap-2">
        <Leaf className="w-3.5 h-3.5 text-emerald-400" />
        <span>FCO Compliant 100% Organic Soil Carbon | Pan-India Doorstep Logistics via Shiprocket</span>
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
                                    className={`text-[11px] font-bold flex items-center gap-1 ${
                                      currentVariant.stockQuantity <= 20
                                        ? 'text-amber-700'
                                        : 'text-emerald-700'
                                    }`}
                                  >
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full ${
                                        currentVariant.stockQuantity <= 20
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
                                      className={`text-xs py-1.5 px-2 rounded-lg border font-medium transition ${
                                        isSelected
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
                                Incl. 5% GST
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

        {/* TAB 2: HOW TO APPLY */}
        {activeTab === 'how-to-use' && <HowToUse />}

        {/* TAB 3: TRACK ORDER */}
        {activeTab === 'track' && <TrackOrder />}

        {/* TAB 4: B2B BULK QUOTES */}
        {activeTab === 'b2b' && <B2BEnquiry />}

        {/* TAB 7: WHY BIOCHAR */}
        {activeTab === 'why' && <WhyBiochar />}

        {/* TAB 8: ABOUT & CONTACT */}
        {activeTab === 'about' && <AboutContact />}

        {/* TAB 9: FULL PAGE DELIVERY & CHECKOUT */}
        {activeTab === 'checkout' && (
          <CheckoutPage
            cart={cart}
            onUpdateQuantity={updateQuantity}
            onClearCart={() => setCart([])}
            onBackToShop={() => {
              setActiveTab('shop')
              setSelectedProduct(null)
            }}
            onTrackOrder={(orderNumber) => {
              setActiveTab('track')
              setSelectedProduct(null)
            }}
          />
        )}
      </main>

      {/* Cart & Checkout Drawer */}
      <CheckoutDrawer
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        onUpdateQuantity={updateQuantity}
        onClearCart={() => setCart([])}
        onOpenFullCheckout={() => {
          setIsCheckoutOpen(false)
          setActiveTab('checkout')
          setSelectedProduct(null)
        }}
      />

      {/* Policy Modal */}
      <PolicyModal policyKey={activePolicy} onClose={() => setActivePolicy(null)} />

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-12 border-t border-slate-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <img src="/logo.png" alt="Ecozza Green" className="h-6 w-auto" />
              <span className="font-bold text-white text-base">Ecozza Green</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              India's premium biomass pyrolysis soil conditioner. NABL tested, FCO compliant, and sequestering carbon permanently.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Quick Navigation</h4>
            <div className="flex flex-col space-y-1.5 text-xs text-slate-400">
              <button onClick={() => { setActiveTab('shop'); setSelectedProduct(null); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="text-left hover:text-white">Shop Catalog</button>
              <button onClick={() => setActiveTab('how-to-use')} className="text-left hover:text-white">How to Apply Guide</button>
              <button onClick={() => setActiveTab('b2b')} className="text-left hover:text-white">B2B Bulk Quotes</button>
              <button onClick={() => setActiveTab('track')} className="text-left hover:text-white">Track Order</button>
            </div>
          </div>
          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Compliance & Policies</h4>
            <div className="flex flex-col space-y-1.5 text-xs text-slate-400">
              <button onClick={() => setActivePolicy('privacy')} className="text-left hover:text-white">Privacy Policy</button>
              <button onClick={() => setActivePolicy('terms')} className="text-left hover:text-white">Terms of Sale</button>
              <button onClick={() => setActivePolicy('shipping')} className="text-left hover:text-white">Shipping & Freight Policy</button>
              <button onClick={() => setActivePolicy('returns')} className="text-left hover:text-white">Returns & Refund Policy</button>
              <div className="text-[11px] text-emerald-400 pt-1">✓ FCO Standard Compliant (HSN: 31059090)</div>
            </div>
          </div>
          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Direct Support</h4>
            <p className="text-xs text-slate-400 mb-2">
              For agricultural estate tenders & jumbo bag deliveries:
            </p>
            <div className="text-emerald-400 font-mono text-xs">
              +91-98765-43210 | care@ecozza.green
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-8 border-t border-slate-800/80 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Ecozza Green. All rights reserved.
        </div>
      </footer>

      {/* Mobile Sticky Bottom Navigation Bar */}
      {activeTab !== 'checkout' && (
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 py-2 px-3 flex justify-around items-center shadow-lg">
          <button
            onClick={() => {
              setActiveTab('shop')
              setSelectedProduct(null)
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-bold transition ${
              activeTab === 'shop' && !selectedProduct ? 'text-emerald-800' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>Store</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('how-to-use')
              setSelectedProduct(null)
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-bold transition ${
              activeTab === 'how-to-use' ? 'text-emerald-800' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span>How to Use</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('track')
              setSelectedProduct(null)
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-bold transition ${
              activeTab === 'track' ? 'text-emerald-800' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Truck className="w-5 h-5" />
            <span>Track</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('checkout')
              setSelectedProduct(null)
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className="relative flex flex-col items-center gap-0.5 text-[10px] font-bold text-slate-500 hover:text-emerald-800 transition"
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5" />
              {totalItemsCount > 0 && (
                <span className="absolute -top-1 -right-2 w-4 h-4 rounded-full bg-emerald-700 text-white text-[9px] flex items-center justify-center font-bold">
                  {totalItemsCount}
                </span>
              )}
            </div>
            <span>Checkout</span>
          </button>
        </nav>
      )}
    </div>
  )
}
