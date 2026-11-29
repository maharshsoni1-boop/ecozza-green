import React from 'react'
import { MapPin, Mail, MessageSquare, Factory, ExternalLink, Leaf } from 'lucide-react'

export function AboutContact() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#EBF3EE] text-[#0D3B26] border border-[#0D3B26]/15">
          <Factory className="w-3.5 h-3.5" />
          About Ecozza Green
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#1C211E] tracking-tight">
          Regenerative soil carbon, made in India
        </h1>
        <p className="text-sm sm:text-base text-[#4E5751]">
          Helping home gardeners, plant nurseries, and farmers build healthier, moisture-holding soils with pure biochar.
        </p>
      </div>

      <div className="bg-white p-7 sm:p-10 rounded-3xl border border-[#E5DEC9] shadow-sm space-y-6">
        <div className="flex items-center gap-2 text-[#0D3B26]">
          <Leaf className="w-5 h-5" />
          <h2 className="font-heading text-xl font-bold text-[#1C211E]">
            Why we focus on one product done right
          </h2>
        </div>

        <p className="text-sm text-[#4E5751] leading-relaxed">
          In warm climates across India, ordinary compost breaks down rapidly, leaving potted plants and farm plots dry, compacted, and thirsty. Biochar offers a lasting structural upgrade: porous carbon granules made from clean agricultural biomass that hold water, nutrients, and beneficial soil microbes for years.
        </p>
        <p className="text-sm text-[#4E5751] leading-relaxed">
          Instead of diluting attention across dozens of inputs, Ecozza Green specializes in <strong className="text-[#1C211E]">Biochar Soil Enhancer</strong>, offered in practical 500 g, 1 kg, and 5 kg packs for home growers, plus bulk supply for nurseries and commercial farms.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#F0EAE0]">
          <div className="p-4 rounded-2xl bg-[#FAF7F0] border border-[#E5DEC9]">
            <span className="font-heading font-bold text-sm text-[#1C211E] block mb-1">
              Clean plant biomass
            </span>
            <p className="text-xs text-[#4E5751]">
              Produced from woody agricultural residues, free from plastics, municipal waste, or synthetic fillers.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#FAF7F0] border border-[#E5DEC9]">
            <span className="font-heading font-bold text-sm text-[#1C211E] block mb-1">
              Graded for easy mixing
            </span>
            <p className="text-xs text-[#4E5751]">
              Consistent granules that mix smoothly with water or compost without blowing away.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#FAF7F0] border border-[#E5DEC9]">
            <span className="font-heading font-bold text-sm text-[#1C211E] block mb-1">
              Batch lab analysis
            </span>
            <p className="text-xs text-[#4E5751]">
              [ADD CERTIFICATE] - Batch lab testing details and quality certificates will be posted here.
            </p>
          </div>
        </div>
      </div>

      {/* Contact Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-[#E5DEC9] shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-[#EBF3EE] text-[#0D3B26] flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
          <h3 className="font-heading font-bold text-[#1C211E] text-base">WhatsApp support</h3>
          <p className="text-xs text-[#4E5751]">
            Quick help with order updates, dosage guidance, and bulk orders.
          </p>
          <a
            href="https://wa.me/917778028946?text=Hello%20Ecozza%20Green%2C%20I%20have%20an%20inquiry%20regarding%20biochar."
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D3B26] hover:underline pt-1"
          >
            <span>+91 77780 28946</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-[#E5DEC9] shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-[#F5EDE6] text-[#7C5338] flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </div>
          <h3 className="font-heading font-bold text-[#1C211E] text-base">Email support</h3>
          <p className="text-xs text-[#4E5751]">
            Order inquiries, nursery supply, and customer care questions.
          </p>
          <a
            href="mailto:ecozzagreen@gmail.com"
            className="inline-block font-mono text-xs text-[#0D3B26] font-bold pt-1 hover:underline"
          >
            ecozzagreen@gmail.com
          </a>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-[#E5DEC9] shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-[#EBF3EE] text-[#0D3B26] flex items-center justify-center">
            <MapPin className="w-5 h-5" />
          </div>
          <h3 className="font-heading font-bold text-[#1C211E] text-base">Location</h3>
          <p className="text-xs text-[#4E5751]">
            Ahmedabad, Gujarat, India{' '}
            <span className="text-[#7C5338]">[Placeholder: Replace with exact facility street address]</span>
          </p>
        </div>
      </div>
    </div>
  )
}
