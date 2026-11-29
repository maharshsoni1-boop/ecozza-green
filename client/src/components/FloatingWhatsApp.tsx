import React from 'react'
import { MessageCircle } from 'lucide-react'

export function FloatingWhatsApp() {
  return (
    <a
      href="https://wa.me/917778028946?text=Hello%20Ecozza%20Green%2C%20I%20have%20a%20question%20about%20Biochar%20Soil%20Enhancer."
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with Ecozza Green on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#128C7E] hover:bg-[#0E7468] text-white font-heading font-bold text-xs sm:text-sm shadow-lg shadow-black/20 transition-all hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#128C7E]"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline">WhatsApp Us</span>
    </a>
  )
}
