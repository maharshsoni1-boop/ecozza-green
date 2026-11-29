import React, { useState } from 'react'
import {
  ShoppingBag,
  X,
  Plus,
  Minus,
  Trash2,
  Truck,
  ArrowRight,
  ShieldCheck,
  Tag,
  Check,
} from 'lucide-react'

export interface CartItem {
  variantId: string
  productName: string
  variantTitle: string
  price: number
  weightKg: number
  quantity: number
  image?: string
}

interface CheckoutDrawerProps {
  isOpen: boolean
  onClose: () => void
  cart: CartItem[]
  onUpdateQuantity: (variantId: string, delta: number) => void
  onClearCart: () => void
  onOpenFullCheckout?: () => void
}

export function CheckoutDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onClearCart,
  onOpenFullCheckout,
}: CheckoutDrawerProps) {
  const [couponOpen, setCouponOpen] = useState(false)
  const [couponCode, setCouponCode] = useState('')
  const [couponApplied, setCouponApplied] = useState(false)
  const [couponError, setCouponError] = useState<string | null>(null)

  if (!isOpen) return null

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0)
  const totalWeightKg = cart.reduce((acc, item) => acc + (item.weightKg || 1) * item.quantity, 0)
  const totalItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0)

  // 10% discount if sample coupon applied
  const discount = couponApplied ? Math.round(subtotal * 0.1) : 0
  const finalTotal = Math.max(0, subtotal - discount)

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = couponCode.trim().toUpperCase()
    if (clean === 'ECO10' || clean === 'ORGANIC10' || clean === 'SOIL10') {
      setCouponApplied(true)
      setCouponError(null)
    } else if (clean.length === 0) {
      setCouponError('Please enter a coupon code.')
    } else {
      setCouponError('Invalid coupon code. Try ECO10.')
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="cart-drawer-title" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#FAF7F0] border-l border-[#E5DEC9] shadow-2xl flex flex-col">
          {/* Header */}
          <div className="px-4 sm:px-6 py-4 bg-white border-b border-[#E5DEC9] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#0D3B26]" />
              <h2 id="cart-drawer-title" className="font-heading font-extrabold text-lg text-[#1C211E]">
                Shopping cart
              </h2>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#EBF3EE] text-[#0D3B26]">
                {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart"
              className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#7B827D] hover:text-[#1C211E] hover:bg-[#FAF7F0] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Alert Bar */}
          <div className="bg-[#EBF3EE] px-4 py-2 border-b border-[#0D3B26]/10 flex items-center justify-center gap-1.5 text-xs font-semibold text-[#0D3B26]">
            <Truck className="w-4 h-4" />
            <span>Free pan-India delivery included</span>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-3">
            {cart.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#EDE6D6] text-[#7C5338] flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <p className="font-heading font-bold text-base text-[#1C211E]">Your cart is empty</p>
                  <p className="text-xs text-[#7B827D]">Add biochar soil enhancer to start improving your soil.</p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-6 rounded-xl bg-[#0D3B26] text-white text-xs font-bold shadow-sm"
                >
                  Continue shopping
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.variantId}
                  className="bg-white rounded-xl border border-[#E5DEC9] p-3 shadow-xs flex items-center gap-3"
                >
                  <img
                    src={item.image || '/images/biochar-soil-enhancer-front.jpg'}
                    alt={item.productName}
                    className="w-16 h-16 object-cover rounded-lg bg-[#FAF7F0] border border-[#E5DEC9] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-heading font-bold text-xs sm:text-sm text-[#1C211E] truncate">
                      {item.productName}
                    </h3>
                    <p className="text-xs text-[#4E5751] font-medium mt-0.5">
                      Pack: <span className="font-semibold text-[#0D3B26]">{item.variantTitle}</span>
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="font-bold text-xs sm:text-sm text-[#1C211E]">
                        ₹{item.price * item.quantity}
                      </span>
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-[#D8D0BA] rounded-lg bg-[#FAF7F0]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.variantId, -1)}
                          aria-label={item.quantity === 1 ? 'Remove item' : 'Decrease quantity'}
                          className="min-h-[32px] min-w-[32px] flex items-center justify-center text-[#1C211E] hover:bg-[#EDE6D6] transition-colors"
                        >
                          {item.quantity === 1 ? <Trash2 className="w-3.5 h-3.5 text-red-600" /> : <Minus className="w-3.5 h-3.5" />}
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-[#1C211E]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.variantId, 1)}
                          aria-label="Increase quantity"
                          className="min-h-[32px] min-w-[32px] flex items-center justify-center text-[#1C211E] hover:bg-[#EDE6D6] transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}

            {/* Collapsed Coupon Section */}
            {cart.length > 0 && (
              <div className="pt-2">
                {!couponOpen ? (
                  <button
                    type="button"
                    onClick={() => setCouponOpen(true)}
                    className="min-h-[44px] text-xs font-semibold text-[#0D3B26] hover:underline flex items-center gap-1.5"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>Have a coupon code? Click to enter</span>
                  </button>
                ) : (
                  <div className="bg-white p-3 rounded-xl border border-[#E5DEC9] space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#1C211E]">Apply Discount Coupon</span>
                      <button
                        type="button"
                        onClick={() => {
                          setCouponOpen(false)
                          setCouponError(null)
                        }}
                        className="text-[#7B827D] hover:text-[#1C211E]"
                      >
                        Cancel
                      </button>
                    </div>
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        placeholder="e.g. ECO10"
                        className="flex-1 min-h-[40px] px-3 rounded-lg border border-[#D8D0BA] bg-[#FAF7F0] text-xs font-mono font-bold uppercase focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#0D3B26]"
                      />
                      <button
                        type="submit"
                        className="min-h-[40px] px-3.5 rounded-lg bg-[#0D3B26] text-white text-xs font-bold hover:bg-[#0A2F1E] transition-colors"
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
            )}
          </div>

          {/* Footer with Totals and Proceed to Checkout Button */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-6 bg-white border-t border-[#E5DEC9] space-y-3">
              <div className="space-y-1.5 text-xs text-[#4E5751]">
                <div className="flex justify-between">
                  <span>Subtotal ({totalItemsCount} items, {totalWeightKg} kg)</span>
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
                <div className="pt-2 border-t border-[#E5DEC9] flex justify-between items-baseline">
                  <div>
                    <span className="font-heading font-extrabold text-sm text-[#1C211E] block">Total amount</span>
                    <span className="text-[10px] text-[#7B827D]">Inclusive of all taxes</span>
                  </div>
                  <span className="font-heading font-extrabold text-xl text-[#0D3B26]">
                    ₹{finalTotal}
                  </span>
                </div>
              </div>

              {/* Primary Action Button */}
              <button
                type="button"
                onClick={() => {
                  if (onOpenFullCheckout) {
                    onOpenFullCheckout()
                  }
                }}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#0D3B26] hover:bg-[#0A2F1E] text-white font-heading font-bold text-sm shadow-md shadow-[#0D3B26]/20 transition-all flex items-center justify-center gap-2 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0D3B26]"
              >
                <span>Proceed to checkout, ₹{finalTotal}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-[#7B827D]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0D3B26]" />
                <span>SSL encrypted and 100% secure checkout</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
