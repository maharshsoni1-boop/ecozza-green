import React, { useState, useEffect } from 'react'
import {
  ShoppingBag,
  ArrowLeft,
  Truck,
  CheckCircle2,
  ShieldCheck,
  CreditCard,
  Lock,
  Loader2,
  Tag,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { apiUrl } from '@/lib/api'
import type { CartItem } from '@/components/CheckoutDrawer'
import type { OrderConfirmationData } from '@/components/ConfirmationPage'

interface CheckoutPageProps {
  cart: CartItem[]
  onUpdateQuantity: (variantId: string, delta: number) => void
  onClearCart: () => void
  onBackToShop: () => void
  onOrderComplete: (orderData: OrderConfirmationData) => void
}

type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod'

export function CheckoutPage({
  cart,
  onClearCart,
  onBackToShop,
  onOrderComplete,
}: CheckoutPageProps) {
  // Step 1: Contact
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')

  // Step 2: Delivery address (in exact order: full name, pincode, house/flat, street/area, landmark, city, state)
  const [customerName, setCustomerName] = useState('')
  const [pincode, setPincode] = useState(() => {
    try {
      const saved = localStorage.getItem('ecozza_pincode')
      return saved && /^\d{6}$/.test(saved) ? saved : ''
    } catch {
      return ''
    }
  })
  const [houseNumber, setHouseNumber] = useState('')
  const [streetArea, setStreetArea] = useState('')
  const [landmark, setLandmark] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('Gujarat')
  const [billingSameAsDelivery, setBillingSameAsDelivery] = useState(true)

  // Pincode lookup state
  const [pincodeInfo, setPincodeInfo] = useState<any>(null)
  const [pinLoading, setPinLoading] = useState(false)

  // Step 3: Payment method
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi')

  // Collapsed coupon field
  const [couponOpen, setCouponOpen] = useState(false)
  const [couponCode, setCouponCode] = useState('')
  const [couponApplied, setCouponApplied] = useState(false)
  const [couponError, setCouponError] = useState<string | null>(null)

  // Mobile collapsible summary
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false)

  // Inline errors
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  // Processing state
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false)

  // Amounts
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0)
  const totalItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0)
  const discount = couponApplied ? Math.round(subtotal * 0.1) : 0
  const shippingFee = 0 // Free delivery
  const codFee = 0 // Free COD
  const total = Math.max(0, subtotal - discount + shippingFee + codFee)

  // Pre-calculate total savings compared to MRP
  const totalMrp = cart.reduce((acc, item) => {
    // Estimating standard MRP from price
    const mrp = item.price >= 799 ? 999 : item.price >= 200 ? 249 : 199
    return acc + mrp * item.quantity
  }, 0)
  const totalSavings = Math.max(0, totalMrp - total)

  // Pincode check on change
  useEffect(() => {
    const clean = pincode.trim()
    if (clean.length === 6) {
      calculateShipping(clean)
    }
  }, [pincode])

  const calculateShipping = async (cleanPin: string) => {
    setPinLoading(true)
    try {
      const res = await fetch(
        apiUrl(`/api/pincode/${cleanPin}?weightKg=1&subtotal=${subtotal}`)
      )
      const data = await res.json()
      if (data && data.success && data.data) {
        setPincodeInfo(data.data)
        setCity(data.data.city || '')
        setState(data.data.state || '')
        try {
          localStorage.setItem('ecozza_pincode', cleanPin)
        } catch {}
      } else {
        fallbackPincode(cleanPin)
      }
    } catch {
      fallbackPincode(cleanPin)
    } finally {
      setPinLoading(false)
    }
  }

  const fallbackPincode = (cleanPin: string) => {
    const prefix = parseInt(cleanPin.slice(0, 2), 10)
    let guessedState = 'India'
    let guessedCity = 'City Area'
    if (prefix >= 36 && prefix <= 39) {
      guessedState = 'Gujarat'
      guessedCity = prefix === 39 ? 'Surat Zone' : prefix === 36 ? 'Rajkot Zone' : 'Ahmedabad Zone'
    } else if (prefix >= 40 && prefix <= 44) {
      guessedState = 'Maharashtra'
      guessedCity = 'Mumbai and Pune Zone'
    } else if (prefix >= 11 && prefix <= 13) {
      guessedState = 'Delhi NCR'
      guessedCity = 'New Delhi'
    } else if (prefix >= 56 && prefix <= 59) {
      guessedState = 'Karnataka'
      guessedCity = 'Bengaluru'
    }
    const info = {
      pincode: cleanPin,
      city: guessedCity,
      state: guessedState,
      isServiceable: true,
      isCodAvailable: true,
      deliveryTatDays: 4,
      carrierName: 'Standard Courier',
    }
    setPincodeInfo(info)
    setCity(guessedCity)
    setState(guessedState)
  }

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = couponCode.trim().toUpperCase()
    if (clean === 'ECO10' || clean === 'ORGANIC10' || clean === 'SOIL10') {
      setCouponApplied(true)
      setCouponError(null)
    } else if (clean.length === 0) {
      setCouponError('Enter a coupon code.')
    } else {
      setCouponError('Invalid coupon code. Try ECO10.')
    }
  }

  const validateForm = () => {
    const errors: Record<string, string> = {}
    const cleanPhone = customerPhone.trim().replace(/\D/g, '')

    if (!cleanPhone || cleanPhone.length !== 10 || !/^[6-9][0-9]{9}$/.test(cleanPhone)) {
      errors.phone = 'Enter a valid 10 digit mobile number.'
    }

    if (!customerEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      errors.email = 'Enter a valid email address for order confirmation.'
    }

    if (!customerName.trim() || customerName.trim().length < 2) {
      errors.name = 'Enter your full name.'
    }

    if (!pincode.trim() || !/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      errors.pincode = 'Enter a 6 digit pincode.'
    }

    if (!houseNumber.trim() || houseNumber.trim().length < 2) {
      errors.houseNumber = 'Enter house or flat number.'
    }

    if (!streetArea.trim() || streetArea.trim().length < 3) {
      errors.streetArea = 'Enter street and area.'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handlePlaceOrder = async () => {
    if (!validateForm()) {
      window.scrollTo({ top: 80, behavior: 'smooth' })
      return
    }

    const fullAddress = `${houseNumber.trim()}, ${streetArea.trim()}${
      landmark.trim() ? `, Near: ${landmark.trim()}` : ''
    }, ${city || pincodeInfo?.city || ''}, ${state || pincodeInfo?.state || ''} - ${pincode.trim()}`

    const shippingAddressPayload = {
      addressLine1: `${houseNumber.trim()}, ${streetArea.trim()}`,
      addressLine2: landmark.trim() ? `Near: ${landmark.trim()}` : '',
      addressLine: fullAddress,
      houseNumber: houseNumber.trim(),
      streetArea: streetArea.trim(),
      landmark: landmark.trim(),
      city: city || pincodeInfo?.city || 'City',
      state: state || pincodeInfo?.state || 'State',
      pincode: pincode.trim(),
    }

    setIsPlacingOrder(true)
    try {
      // 1. Create order on server
      const res = await fetch(apiUrl('/api/orders'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart,
          subtotalAmount: subtotal,
          taxAmount: 0,
          shippingAmount: shippingFee,
          totalAmount: total,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim(),
          paymentMethod,
          shippingAddress: shippingAddressPayload,
          billingAddress: shippingAddressPayload,
        }),
      })

      const json = await res.json()
      if (!json.success) throw new Error(json.error || 'Failed to place order')

      const createdOrder = json.data

      // If COD, complete order immediately
      if (paymentMethod === 'cod') {
        const orderData: OrderConfirmationData = {
          orderNumber: createdOrder.orderNumber,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim(),
          paymentMethodUsed: 'Cash on delivery',
          deliveryAddress: fullAddress,
          deliveryTatDays: pincodeInfo?.deliveryTatDays || 3,
          itemsPurchased: [...cart],
          totalAmount: total,
        }
        onClearCart()
        onOrderComplete(orderData)
        return
      }

      // 2. Initialize online payment (Razorpay gateway)
      const rzpRes = await fetch(apiUrl('/api/razorpay/create-order'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: createdOrder.id }),
      })
      const rzpJson = await rzpRes.json()
      if (!rzpJson.success) throw new Error(rzpJson.error || 'Failed to initialize payment')

      const isLiveOrTestKey = rzpJson.data.keyId && !rzpJson.data.keyId.includes('mock')

      if (isLiveOrTestKey && typeof (window as any).Razorpay !== 'undefined') {
        const options = {
          key: rzpJson.data.keyId,
          amount: rzpJson.data.amount,
          currency: rzpJson.data.currency || 'INR',
          name: 'Ecozza Green',
          description: `Order #${createdOrder.orderNumber}`,
          image: '/logo.png',
          order_id: rzpJson.data.razorpayOrderId,
          handler: async function (response: any) {
            setIsVerifyingPayment(true)
            try {
              const verifyRes = await fetch(apiUrl('/api/razorpay/verify'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                }),
              })
              await verifyRes.json()
              const orderData: OrderConfirmationData = {
                orderNumber: createdOrder.orderNumber,
                customerName: customerName.trim(),
                customerPhone: customerPhone.trim(),
                customerEmail: customerEmail.trim(),
                paymentMethodUsed: paymentMethod === 'upi' ? 'UPI' : paymentMethod === 'card' ? 'Card' : 'Net banking',
                deliveryAddress: fullAddress,
                deliveryTatDays: pincodeInfo?.deliveryTatDays || 3,
                itemsPurchased: [...cart],
                totalAmount: total,
              }
              onClearCart()
              onOrderComplete(orderData)
            } catch (vErr: any) {
              alert(`Payment verification failed: ${vErr.message}`)
            } finally {
              setIsVerifyingPayment(false)
              setIsPlacingOrder(false)
            }
          },
          prefill: {
            name: customerName,
            email: customerEmail,
            contact: customerPhone,
          },
          theme: { color: '#0D3B26' },
          modal: {
            ondismiss: function () {
              setIsPlacingOrder(false)
            },
          },
        }
        const rzp = new (window as any).Razorpay(options)
        rzp.open()
      } else {
        // Fallback simulation for testing
        setIsVerifyingPayment(true)
        const verifyRes = await fetch(apiUrl('/api/razorpay/verify'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpayOrderId: rzpJson.data.razorpayOrderId,
            razorpayPaymentId: `pay_rzp_${Date.now()}`,
            razorpaySignature: 'simulated_sig',
          }),
        })
        await verifyRes.json()
        const orderData: OrderConfirmationData = {
          orderNumber: createdOrder.orderNumber,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim(),
          paymentMethodUsed: paymentMethod === 'upi' ? 'UPI' : paymentMethod === 'card' ? 'Card' : 'Net banking',
          deliveryAddress: fullAddress,
          deliveryTatDays: pincodeInfo?.deliveryTatDays || 3,
          itemsPurchased: [...cart],
          totalAmount: total,
        }
        onClearCart()
        onOrderComplete(orderData)
        setIsVerifyingPayment(false)
      }
    } catch (err: any) {
      alert(`Could not place order: ${err.message}`)
    } finally {
      setIsVerifyingPayment(false)
      setIsPlacingOrder(false)
    }
  }

  // Verification loader
  if (isVerifyingPayment) {
    return (
      <div className="fixed inset-0 z-50 bg-[#FAF7F0]/90 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-[#E5DEC9] shadow-2xl p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#EBF3EE] text-[#0D3B26] flex items-center justify-center mx-auto">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
          <h2 className="font-heading text-xl font-extrabold text-[#1C211E]">Confirming your payment...</h2>
          <p className="text-xs sm:text-sm text-[#4E5751]">
            Please do not close this window. We are generating your order confirmation.
          </p>
        </div>
      </div>
    )
  }

  // Empty cart
  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-5">
        <div className="w-16 h-16 bg-[#EDE6D6] text-[#7C5338] rounded-full flex items-center justify-center mx-auto">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#1C211E]">Your cart is empty</h2>
          <p className="text-xs sm:text-sm text-[#4E5751] max-w-sm mx-auto">
            Add Biochar soil enhancer (500 g, 1 kg, or 5 kg) to your cart to begin checkout.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToShop}
          className="min-h-[44px] px-6 rounded-xl bg-[#0D3B26] hover:bg-[#0A2F1E] text-white font-heading font-bold text-xs sm:text-sm shadow-sm"
        >
          Back to product
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-12 text-[#1C211E]">
      {/* Mobile Collapsible Summary on Top */}
      <div className="lg:hidden mb-6 bg-white rounded-2xl border border-[#E5DEC9] overflow-hidden shadow-xs">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((prev) => !prev)}
          className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between text-xs font-semibold text-[#1C211E]"
        >
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#0D3B26]" />
            <span>Order summary ({totalItemsCount} items)</span>
            {mobileSummaryOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
          <span className="font-bold text-sm text-[#0D3B26]">₹{total}</span>
        </button>

        {mobileSummaryOpen && (
          <div className="px-4 pb-4 pt-1 border-t border-[#F0EAE0] space-y-3 text-xs">
            <div className="divide-y divide-[#F0EAE0]">
              {cart.map((item) => (
                <div key={item.variantId} className="py-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img
                      src={item.image || '/images/biochar-soil-enhancer-front.jpg'}
                      alt=""
                      className="w-8 h-8 rounded object-cover border border-[#E5DEC9]"
                    />
                    <div>
                      <span className="font-medium text-[#1C211E]">{item.productName}</span>
                      <span className="text-[#7B827D] block">{item.variantTitle} × {item.quantity}</span>
                    </div>
                  </div>
                  <span className="font-bold text-[#1C211E]">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-[#E5DEC9] space-y-1 text-[#4E5751]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#0D3B26] font-semibold">
                  <span>Discount</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between text-[#0D3B26]">
                <span>Delivery</span>
                <span>Free</span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>Inclusive</span>
              </div>
              {totalSavings > 0 && (
                <div className="flex justify-between font-semibold text-[#0D3B26] pt-1">
                  <span>Total savings</span>
                  <span>You save ₹{totalSavings}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: 3 Clearly Separated Steps (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <button
            type="button"
            onClick={onBackToShop}
            className="text-xs font-semibold text-[#0D3B26] hover:underline flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to product</span>
          </button>

          {/* STEP 1: CONTACT */}
          <section className="bg-white rounded-2xl border border-[#E5DEC9] p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-[#F0EAE0]">
              <span className="w-6 h-6 rounded-full bg-[#0D3B26] text-white flex items-center justify-center font-bold text-xs">
                1
              </span>
              <h2 className="font-heading font-extrabold text-base text-[#1C211E]">
                Contact
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Mobile number (+91, 10 digits) */}
              <div>
                <label htmlFor="customerPhone" className="text-xs font-bold text-[#1C211E] block mb-1">
                  Mobile number *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#7B827D]">
                    +91
                  </span>
                  <input
                    id="customerPhone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    maxLength={10}
                    value={customerPhone}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 10)
                      setCustomerPhone(val)
                      if (formErrors.phone) setFormErrors((prev) => ({ ...prev, phone: '' }))
                    }}
                    placeholder="10 digit mobile number"
                    className={`w-full min-h-[44px] pl-12 pr-3 rounded-xl border text-xs sm:text-sm font-medium ${
                      formErrors.phone ? 'border-red-500 bg-red-50/50' : 'border-[#D8D0BA] bg-[#FAF7F0] focus:bg-white'
                    } focus:outline-none focus:ring-2 focus:ring-[#0D3B26]`}
                  />
                </div>
                {formErrors.phone && <p className="text-xs text-red-600 mt-1">{formErrors.phone}</p>}
              </div>

              {/* Email address */}
              <div>
                <label htmlFor="customerEmail" className="text-xs font-bold text-[#1C211E] block mb-1">
                  Email address *
                </label>
                <input
                  id="customerEmail"
                  type="email"
                  autoComplete="email"
                  value={customerEmail}
                  onChange={(e) => {
                    setCustomerEmail(e.target.value)
                    if (formErrors.email) setFormErrors((prev) => ({ ...prev, email: '' }))
                  }}
                  placeholder="ramesh@farm.in"
                  className={`w-full min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-medium ${
                    formErrors.email ? 'border-red-500 bg-red-50/50' : 'border-[#D8D0BA] bg-[#FAF7F0] focus:bg-white'
                  } focus:outline-none focus:ring-2 focus:ring-[#0D3B26]`}
                />
                {formErrors.email && <p className="text-xs text-red-600 mt-1">{formErrors.email}</p>}
              </div>
            </div>
          </section>

          {/* STEP 2: DELIVERY ADDRESS */}
          <section className="bg-white rounded-2xl border border-[#E5DEC9] p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-[#F0EAE0]">
              <span className="w-6 h-6 rounded-full bg-[#0D3B26] text-white flex items-center justify-center font-bold text-xs">
                2
              </span>
              <h2 className="font-heading font-extrabold text-base text-[#1C211E]">
                Delivery address
              </h2>
            </div>

            <div className="space-y-3.5">
              {/* 1. Full name */}
              <div>
                <label htmlFor="customerName" className="text-xs font-bold text-[#1C211E] block mb-1">
                  Full name *
                </label>
                <input
                  id="customerName"
                  type="text"
                  autoComplete="name"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value)
                    if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: '' }))
                  }}
                  placeholder="e.g. Ramesh Patel"
                  className={`w-full min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-medium ${
                    formErrors.name ? 'border-red-500 bg-red-50/50' : 'border-[#D8D0BA] bg-[#FAF7F0] focus:bg-white'
                  } focus:outline-none focus:ring-2 focus:ring-[#0D3B26]`}
                />
                {formErrors.name && <p className="text-xs text-red-600 mt-1">{formErrors.name}</p>}
              </div>

              {/* 2. Pincode (6 digits, auto fill city & state) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="pincode" className="text-xs font-bold text-[#1C211E]">
                    Pincode (6 digits) *
                  </label>
                  {pinLoading && (
                    <span className="text-[11px] text-[#0D3B26] flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" /> Looking up city...
                    </span>
                  )}
                </div>
                <input
                  id="pincode"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '')
                    setPincode(val)
                    if (formErrors.pincode) setFormErrors((prev) => ({ ...prev, pincode: '' }))
                  }}
                  placeholder="6 digit pincode (e.g. 380054)"
                  className={`w-full min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-medium ${
                    formErrors.pincode ? 'border-red-500 bg-red-50/50' : 'border-[#D8D0BA] bg-[#FAF7F0] focus:bg-white'
                  } focus:outline-none focus:ring-2 focus:ring-[#0D3B26]`}
                />
                {formErrors.pincode && <p className="text-xs text-red-600 mt-1">{formErrors.pincode}</p>}

                {pincodeInfo && (
                  <div className="mt-2 p-2.5 bg-[#EBF3EE] border border-[#0D3B26]/15 rounded-xl text-xs text-[#0D3B26] flex items-center justify-between">
                    <span className="font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      Delivery to {pincodeInfo.city}, {pincodeInfo.state} (Estimated in {pincodeInfo.deliveryTatDays || 3} to {(pincodeInfo.deliveryTatDays || 3) + 2} days)
                    </span>
                    <span className="text-[11px] font-bold bg-white px-2 py-0.5 rounded-md border border-[#0D3B26]/10">
                      Free delivery
                    </span>
                  </div>
                )}
              </div>

              {/* 3. House or flat number */}
              <div>
                <label htmlFor="houseNumber" className="text-xs font-bold text-[#1C211E] block mb-1">
                  House or flat number, building or farm name *
                </label>
                <input
                  id="houseNumber"
                  type="text"
                  autoComplete="address-line1"
                  value={houseNumber}
                  onChange={(e) => {
                    setHouseNumber(e.target.value)
                    if (formErrors.houseNumber) setFormErrors((prev) => ({ ...prev, houseNumber: '' }))
                  }}
                  placeholder="e.g. Survey No. 42 / Plot 14, Green Acres Farm"
                  className={`w-full min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-medium ${
                    formErrors.houseNumber ? 'border-red-500 bg-red-50/50' : 'border-[#D8D0BA] bg-[#FAF7F0] focus:bg-white'
                  } focus:outline-none focus:ring-2 focus:ring-[#0D3B26]`}
                />
                {formErrors.houseNumber && <p className="text-xs text-red-600 mt-1">{formErrors.houseNumber}</p>}
              </div>

              {/* 4. Street and area */}
              <div>
                <label htmlFor="streetArea" className="text-xs font-bold text-[#1C211E] block mb-1">
                  Street and area, road or village name *
                </label>
                <input
                  id="streetArea"
                  type="text"
                  autoComplete="address-line2"
                  value={streetArea}
                  onChange={(e) => {
                    setStreetArea(e.target.value)
                    if (formErrors.streetArea) setFormErrors((prev) => ({ ...prev, streetArea: '' }))
                  }}
                  placeholder="e.g. Post Kanodar, Near High School"
                  className={`w-full min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-medium ${
                    formErrors.streetArea ? 'border-red-500 bg-red-50/50' : 'border-[#D8D0BA] bg-[#FAF7F0] focus:bg-white'
                  } focus:outline-none focus:ring-2 focus:ring-[#0D3B26]`}
                />
                {formErrors.streetArea && <p className="text-xs text-red-600 mt-1">{formErrors.streetArea}</p>}
              </div>

              {/* 5. Landmark (optional) */}
              <div>
                <label htmlFor="landmark" className="text-xs font-bold text-[#1C211E] block mb-1">
                  Landmark <span className="text-[#7B827D] font-normal">(optional)</span>
                </label>
                <input
                  id="landmark"
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="e.g. Near Amul Chilling Center / Opposite Toll Plaza"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#D8D0BA] bg-[#FAF7F0] focus:bg-white text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#0D3B26]"
                />
              </div>

              {/* 6. City & State (auto-filled) */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="city" className="text-xs font-bold text-[#1C211E] block mb-1">
                    City
                  </label>
                  <input
                    id="city"
                    type="text"
                    autoComplete="address-level2"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#D8D0BA] bg-[#FAF7F0] focus:bg-white text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#0D3B26]"
                  />
                </div>
                <div>
                  <label htmlFor="state" className="text-xs font-bold text-[#1C211E] block mb-1">
                    State
                  </label>
                  <input
                    id="state"
                    type="text"
                    autoComplete="address-level1"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="State"
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#D8D0BA] bg-[#FAF7F0] focus:bg-white text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#0D3B26]"
                  />
                </div>
              </div>

              {/* Option: Billing address same as delivery (checked by default) */}
              <label className="flex items-center gap-2 pt-1 text-xs text-[#1C211E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={billingSameAsDelivery}
                  onChange={(e) => setBillingSameAsDelivery(e.target.checked)}
                  className="w-4 h-4 rounded text-[#0D3B26] focus:ring-[#0D3B26]"
                />
                <span className="font-medium">Billing address same as delivery</span>
              </label>
            </div>
          </section>

          {/* STEP 3: PAYMENT METHOD */}
          <section className="bg-white rounded-2xl border border-[#E5DEC9] p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-[#F0EAE0]">
              <span className="w-6 h-6 rounded-full bg-[#0D3B26] text-white flex items-center justify-center font-bold text-xs">
                3
              </span>
              <h2 className="font-heading font-extrabold text-base text-[#1C211E]">
                Payment
              </h2>
            </div>

            <div className="space-y-2.5">
              {/* UPI (default) */}
              <label
                className={`min-h-[52px] p-3.5 rounded-xl border-2 flex items-center justify-between cursor-pointer transition-all ${
                  paymentMethod === 'upi'
                    ? 'border-[#0D3B26] bg-[#EBF3EE]/60 shadow-xs'
                    : 'border-[#E5DEC9] bg-[#FAF7F0]/60 hover:border-[#0D3B26]/30'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="upi"
                    checked={paymentMethod === 'upi'}
                    onChange={() => setPaymentMethod('upi')}
                    className="w-4 h-4 text-[#0D3B26] focus:ring-[#0D3B26]"
                  />
                  <div>
                    <span className="font-heading font-bold text-xs sm:text-sm text-[#1C211E] block">
                      UPI (Google Pay, PhonePe, Paytm, BHIM)
                    </span>
                    <span className="text-[11px] text-[#4E5751]">
                      Instant verification and fast courier dispatch.
                    </span>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-[#0D3B26] bg-[#EBF3EE] px-2 py-0.5 rounded-md">
                  Default
                </span>
              </label>

              {/* Cards */}
              <label
                className={`min-h-[52px] p-3.5 rounded-xl border-2 flex items-center justify-between cursor-pointer transition-all ${
                  paymentMethod === 'card'
                    ? 'border-[#0D3B26] bg-[#EBF3EE]/60 shadow-xs'
                    : 'border-[#E5DEC9] bg-[#FAF7F0]/60 hover:border-[#0D3B26]/30'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="w-4 h-4 text-[#0D3B26] focus:ring-[#0D3B26]"
                  />
                  <div>
                    <span className="font-heading font-bold text-xs sm:text-sm text-[#1C211E] block">
                      Credit or debit card
                    </span>
                    <span className="text-[11px] text-[#4E5751]">
                      Visa, Mastercard, RuPay.
                    </span>
                  </div>
                </div>
              </label>

              {/* Net banking */}
              <label
                className={`min-h-[52px] p-3.5 rounded-xl border-2 flex items-center justify-between cursor-pointer transition-all ${
                  paymentMethod === 'netbanking'
                    ? 'border-[#0D3B26] bg-[#EBF3EE]/60 shadow-xs'
                    : 'border-[#E5DEC9] bg-[#FAF7F0]/60 hover:border-[#0D3B26]/30'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="netbanking"
                    checked={paymentMethod === 'netbanking'}
                    onChange={() => setPaymentMethod('netbanking')}
                    className="w-4 h-4 text-[#0D3B26] focus:ring-[#0D3B26]"
                  />
                  <div>
                    <span className="font-heading font-bold text-xs sm:text-sm text-[#1C211E] block">
                      Net banking
                    </span>
                    <span className="text-[11px] text-[#4E5751]">
                      All major Indian scheduled banks.
                    </span>
                  </div>
                </div>
              </label>

              {/* Cash on delivery */}
              <label
                className={`min-h-[52px] p-3.5 rounded-xl border-2 flex items-center justify-between cursor-pointer transition-all ${
                  paymentMethod === 'cod'
                    ? 'border-[#0D3B26] bg-[#EBF3EE]/60 shadow-xs'
                    : 'border-[#E5DEC9] bg-[#FAF7F0]/60 hover:border-[#0D3B26]/30'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="w-4 h-4 text-[#0D3B26] focus:ring-[#0D3B26]"
                  />
                  <div>
                    <span className="font-heading font-bold text-xs sm:text-sm text-[#1C211E] block">
                      Cash on delivery
                    </span>
                    <span className="text-[11px] text-[#4E5751]">
                      Pay cash to the courier agent upon doorstep delivery.
                    </span>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-[#0D3B26]">
                  ₹0 extra (free COD)
                </span>
              </label>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Sticky Order Summary on Desktop (4 cols) */}
        <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E5DEC9] p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#F0EAE0]">
              <h3 className="font-heading font-extrabold text-base text-[#1C211E]">
                Order summary
              </h3>
              <span className="text-xs font-bold text-[#0D3B26]">
                {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}
              </span>
            </div>

            {/* Item list */}
            <div className="space-y-3 max-h-60 overflow-y-auto divide-y divide-[#F0EAE0]">
              {cart.map((item) => (
                <div key={item.variantId} className="pt-2.5 first:pt-0 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={item.image || '/images/biochar-soil-enhancer-front.jpg'}
                      alt=""
                      className="w-10 h-10 object-cover rounded-lg bg-[#FAF7F0] border border-[#E5DEC9] shrink-0"
                    />
                    <div>
                      <span className="font-bold text-[#1C211E] block">{item.productName}</span>
                      <span className="text-[#4E5751]">{item.variantTitle} × {item.quantity}</span>
                    </div>
                  </div>
                  <span className="font-bold text-[#1C211E]">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            {/* Collapsed Coupon Field */}
            <div className="pt-2 border-t border-[#F0EAE0]">
              {!couponOpen ? (
                <button
                  type="button"
                  onClick={() => setCouponOpen(true)}
                  className="min-h-[44px] text-xs font-semibold text-[#0D3B26] hover:underline flex items-center gap-1.5"
                >
                  <Tag className="w-3.5 h-3.5" />
                  <span>Have a discount code? Enter here</span>
                </button>
              ) : (
                <div className="p-3 bg-[#FAF7F0] rounded-xl border border-[#E5DEC9] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#1C211E]">Discount code</span>
                    <button
                      type="button"
                      onClick={() => {
                        setCouponOpen(false)
                        setCouponError(null)
                      }}
                      className="text-[#7B827D] hover:text-[#1C211E]"
                    >
                      Close
                    </button>
                  </div>
                  <form onSubmit={handleApplyCoupon} className="flex gap-1.5">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="e.g. ECO10"
                      className="flex-1 min-h-[38px] px-2.5 rounded-lg border border-[#D8D0BA] bg-white text-xs font-mono font-bold uppercase focus:outline-none focus:ring-1 focus:ring-[#0D3B26]"
                    />
                    <button
                      type="submit"
                      className="min-h-[38px] px-3 rounded-lg bg-[#0D3B26] text-white text-xs font-bold hover:bg-[#0A2F1E] transition-colors"
                    >
                      Apply
                    </button>
                  </form>
                  {couponApplied && (
                    <p className="text-xs text-[#0D3B26] font-semibold flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Coupon applied: 10% discount
                    </p>
                  )}
                  {couponError && (
                    <p className="text-xs text-red-600 font-medium">{couponError}</p>
                  )}
                </div>
              )}
            </div>

            {/* Amounts */}
            <div className="pt-2 border-t border-[#F0EAE0] space-y-1.5 text-xs text-[#4E5751]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-[#1C211E]">₹{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#0D3B26] font-semibold">
                  <span>Discount</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span>Delivery</span>
                <span className="font-bold text-[#0D3B26]">Free</span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>Inclusive of all taxes</span>
              </div>
              {totalSavings > 0 && (
                <div className="flex justify-between font-semibold text-[#0D3B26] pt-1">
                  <span>Total savings</span>
                  <span>You save ₹{totalSavings}</span>
                </div>
              )}
              <div className="pt-2.5 border-t border-[#E5DEC9] flex justify-between items-baseline">
                <div>
                  <span className="font-heading font-extrabold text-sm text-[#1C211E] block">
                    Total
                  </span>
                  <span className="text-[10px] text-[#7B827D]">
                    All taxes and shipping included
                  </span>
                </div>
                <span className="font-heading font-extrabold text-2xl text-[#0D3B26]">
                  ₹{total}
                </span>
              </div>
            </div>

            {/* Pay Button */}
            <button
              type="button"
              disabled={isPlacingOrder}
              onClick={handlePlaceOrder}
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#0D3B26] hover:bg-[#0A2F1E] disabled:bg-slate-300 text-white font-heading font-bold text-sm shadow-md shadow-[#0D3B26]/20 transition-all flex items-center justify-center gap-2 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0D3B26]"
            >
              {isPlacingOrder ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing order...</span>
                </>
              ) : paymentMethod === 'cod' ? (
                <span>Place COD order, ₹{total}</span>
              ) : (
                <span>Pay ₹{total}</span>
              )}
            </button>

            {/* Trust highlights */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#F0EAE0] text-[11px] text-[#7B827D]">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0D3B26]" />
                <span>SSL encrypted</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#0D3B26]" />
                <span>Free delivery</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE STICKY PAY BAR */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#D8D0BA] px-4 py-2.5 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] text-[#7B827D] uppercase font-bold tracking-wider block">
            Total payable
          </span>
          <span className="font-heading font-extrabold text-lg text-[#0D3B26]">
            ₹{total}
          </span>
        </div>
        <button
          type="button"
          disabled={isPlacingOrder}
          onClick={handlePlaceOrder}
          className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#0D3B26] hover:bg-[#0A2F1E] disabled:bg-slate-300 text-white font-heading font-bold text-xs sm:text-sm shadow-md shadow-[#0D3B26]/20 flex items-center justify-center gap-1.5 active:scale-[0.99]"
        >
          {isPlacingOrder ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Processing...</span>
            </>
          ) : paymentMethod === 'cod' ? (
            <span>Place COD order, ₹{total}</span>
          ) : (
            <span>Pay ₹{total}</span>
          )}
        </button>
      </div>
    </div>
  )
}
