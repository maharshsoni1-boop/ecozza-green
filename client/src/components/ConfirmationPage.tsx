import React, { useState } from 'react'
import {
  CheckCircle2,
  Copy,
  Check,
  Truck,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react'
import type { CartItem } from '@/components/CheckoutDrawer'

export interface OrderConfirmationData {
  orderNumber: string
  customerName: string
  customerPhone: string
  customerEmail?: string
  paymentMethodUsed: string
  deliveryAddress: string
  deliveryTatDays?: number
  itemsPurchased: CartItem[]
  totalAmount: number
}

interface ConfirmationPageProps {
  orderData: OrderConfirmationData | null
  onTrackOrder: (orderNumber: string) => void
  onContinueShopping: () => void
}

export function ConfirmationPage({
  orderData,
  onTrackOrder,
  onContinueShopping,
}: ConfirmationPageProps) {
  const [copied, setCopied] = useState(false)

  if (!orderData) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-[#EDE6D6] text-[#7C5338] flex items-center justify-center mx-auto">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="font-heading text-2xl font-extrabold text-[#1C211E]">No recent order found</h1>
        <p className="text-xs sm:text-sm text-[#4E5751]">
          If you placed an order earlier, you can check its status using the tracking page.
        </p>
        <button
          type="button"
          onClick={onContinueShopping}
          className="min-h-[44px] px-6 rounded-xl bg-[#0D3B26] hover:bg-[#0A2F1E] text-white font-bold text-xs sm:text-sm"
        >
          Return to home
        </button>
      </div>
    )
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(orderData.orderNumber)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  const tat = orderData.deliveryTatDays || 3

  return (
    <div className="max-w-3xl mx-auto py-10 px-4 sm:px-6">
      <div className="bg-white rounded-3xl border border-[#E5DEC9] shadow-md p-6 sm:p-10 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2.5">
          <div className="w-16 h-16 rounded-full bg-[#EBF3EE] text-[#0D3B26] flex items-center justify-center mx-auto shadow-xs">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full bg-[#EBF3EE] text-[#0D3B26] text-xs font-bold uppercase tracking-wider border border-[#0D3B26]/15">
            Order confirmed
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#1C211E]">
            Thank you, {orderData.customerName || 'valued customer'}. Your order is confirmed.
          </h1>
          <p className="text-xs sm:text-sm text-[#4E5751] max-w-md mx-auto">
            We will dispatch your package shortly. Tracking details will also be sent to your mobile phone.
          </p>
        </div>

        {/* Details Card */}
        <div className="bg-[#FAF7F0] border border-[#E5DEC9] rounded-2xl p-5 sm:p-6 space-y-4 text-xs sm:text-sm">
          {/* Order ID with Copy Button */}
          <div className="flex items-center justify-between pb-3 border-b border-[#E5DEC9]">
            <div>
              <span className="text-[#7B827D] block text-xs">Order ID</span>
              <span className="font-mono font-bold text-base text-[#1C211E]">
                {orderData.orderNumber}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[40px] px-3.5 rounded-xl border border-[#D8D0BA] bg-white hover:bg-[#F2ECE0] text-[#1C211E] font-medium text-xs flex items-center gap-1.5 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#0D3B26]" />
                  <span className="text-[#0D3B26] font-bold">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy order ID</span>
                </>
              )}
            </button>
          </div>

          {/* Delivery Date & Payment Method */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-[#E5DEC9]">
            <div>
              <span className="text-[#7B827D] block text-xs">Estimated delivery</span>
              <span className="font-semibold text-[#0D3B26] flex items-center gap-1.5 mt-0.5">
                <Truck className="w-4 h-4" />
                Arriving in {tat} to {tat + 2} business days
              </span>
            </div>
            <div>
              <span className="text-[#7B827D] block text-xs">Payment method</span>
              <span className="font-semibold text-[#1C211E] block mt-0.5">
                {orderData.paymentMethodUsed || 'Prepaid'}
              </span>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="pb-3 border-b border-[#E5DEC9]">
            <span className="text-[#7B827D] block text-xs">Delivery address</span>
            <p className="font-medium text-[#1C211E] mt-1">
              {orderData.customerName} • {orderData.customerPhone}
            </p>
            <p className="text-[#4E5751] text-xs mt-0.5 leading-relaxed">
              {orderData.deliveryAddress}
            </p>
          </div>

          {/* Items List */}
          <div>
            <span className="text-[#7B827D] block text-xs mb-2">Purchased items</span>
            <div className="space-y-2">
              {orderData.itemsPurchased.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-[#E5DEC9] text-xs"
                >
                  <div>
                    <span className="font-bold text-[#1C211E]">{item.productName}</span>
                    <span className="text-[#4E5751] block">{item.variantTitle} × {item.quantity}</span>
                  </div>
                  <span className="font-bold text-[#1C211E]">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="pt-3 flex justify-between font-bold text-sm text-[#1C211E]">
              <span>Total amount</span>
              <span className="text-[#0D3B26]">₹{orderData.totalAmount}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onTrackOrder(orderData.orderNumber)}
            className="w-full sm:w-auto min-h-[44px] px-6 rounded-xl bg-[#0D3B26] hover:bg-[#0A2F1E] text-white font-heading font-bold text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-2"
          >
            <Truck className="w-4 h-4" />
            <span>Track order</span>
          </button>
          <button
            type="button"
            onClick={onContinueShopping}
            className="w-full sm:w-auto min-h-[44px] px-6 rounded-xl border border-[#D8D0BA] bg-white hover:bg-[#FAF7F0] text-[#1C211E] font-medium text-xs sm:text-sm transition-colors"
          >
            Continue shopping
          </button>
        </div>
      </div>
    </div>
  )
}
