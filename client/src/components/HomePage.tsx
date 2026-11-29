import React, { useState } from 'react'
import {
  ArrowRight,
  Droplets,
  Sprout,
  Layers,
  ChevronDown,
  ChevronUp,
  Sparkles,
  TreePine,
  Flower2,
  Tractor,
  ShieldCheck,
  Truck,
  RotateCw,
  Award,
} from 'lucide-react'

interface HomePageProps {
  onOpenProduct: () => void
  onOpenB2B: () => void
}

export function HomePage({ onOpenProduct, onOpenB2B }: HomePageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState<'pots' | 'shrubs' | 'farm'>('pots')
  const [soilView, setSoilView] = useState<'with-biochar' | 'without-biochar'>('with-biochar')

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const dosageInfo = {
    pots: {
      category: 'Pots and balconies',
      amount: '50 g to 100 g',
      frequency: 'per plant (8 to 12 inch pots)',
      scoop: '1 to 2 handfuls mixed with potting soil, compost, or potting mix',
      benefit: 'Reduces watering frequency by up to 40% and keeps container root zones consistently moist and aerated.',
      badgeColor: 'bg-[#FAF2E2] text-[#8C5D1E] border-[#E8CFA1]',
    },
    shrubs: {
      category: 'Shrubs and fruit trees',
      amount: '250 g to 500 g',
      frequency: 'per plant or bush',
      scoop: 'Scatter evenly around the root canopy drip line and lightly rake 2 to 3 inches into soil',
      benefit: 'Shields deep feeding roots from dry spells and stimulates active seasonal blooming.',
      badgeColor: 'bg-[#F2F8F3] text-[#1E6B3B] border-[#B7DEBF]',
    },
    farm: {
      category: 'Commercial farms and orchards',
      amount: '250 kg to 500 kg',
      frequency: 'per acre (or 5% to 10% by volume)',
      scoop: 'Pre-blend with farmyard manure or vermicompost before furrow application or field broadcasting',
      benefit: 'Permanent soil conditioning that stops fertilizer leaching and builds true humus.',
      badgeColor: 'bg-[#FDF4ED] text-[#8C461E] border-[#EAC9AD]',
    },
  }

  const faqs = [
    {
      q: 'Is biochar safe for all plants and edible crops?',
      a: 'Yes. Ecozza Green biochar is 100% natural plant carbon produced from clean agricultural biomass without synthetic chemicals, plastics, or fillers. It is completely safe for home vegetable gardens, culinary herbs, flowering pots, fruit trees, and organic farms.',
    },
    {
      q: 'How often do I need to apply biochar to my soil?',
      a: 'Biochar does not break down or wash away like compost or manure. Because of its stable carbon structure, a single application remains active in the soil for years, continuing to hold moisture and support roots season after season.',
    },
    {
      q: 'How is biochar different from ordinary charcoal?',
      a: 'Barbecue or cooking charcoal contains toxic unburnt tars, oils, and chemical residue that kill root biology. Biochar is produced through controlled high-temperature pyrolysis specifically engineered to leave an ultra-clean, porous carbon honeycomb that nurtures living roots.',
    },
    {
      q: 'Can biochar replace my compost or fertilizer?',
      a: 'Biochar is a soil conditioner and moisture sponge, not a chemical fertilizer. It works best when blended with compost, vermicompost, or natural plant feeds. The biochar absorbs those nutrients and prevents them from washing away, feeding your plants gradually.',
    },
    {
      q: 'How fast is pan-India delivery?',
      a: 'We offer free delivery across India. Orders are dispatched quickly and generally arrive in 2 to 3 business days across Western and Central states, and within 3 to 5 business days for the rest of India. Cash on delivery is also available.',
    },
  ]

  return (
    <div className="bg-[#FCFAF5] text-[#1A1F1C]">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-8 pb-16 sm:py-20 border-b border-[#E8DEC9]">
        {/* Warm Golden and Sage Ambient Glows */}
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-[#F5E8CE]/40 via-[#EBF3EC]/25 to-transparent blur-3xl -z-10" />
        <div className="pointer-events-none absolute top-20 right-0 w-96 h-96 bg-[#C58B24]/10 rounded-full blur-3xl -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              {/* Product Category Pill */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FAF3E4] border border-[#E8CFA1] text-[#8C5D1E] shadow-xs">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C58B24]" />
                <span className="font-heading font-bold text-sm tracking-wide">
                  Certified Soil Conditioner
                </span>
                <span className="text-[#C58B24] font-medium">•</span>
                <span className="text-xs font-semibold text-[#664213]">Free Delivery in India</span>
              </div>

              {/* Bold, Confident Headline */}
              <h1 className="font-heading text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-[#0D3B26] leading-[1.12]">
                Healthier soil. Stronger plants.{' '}
                <span className="text-[#C58B24] block sm:inline">Carbon locked in ground.</span>
              </h1>

              {/* Clear, Readable Subtitle */}
              <p className="text-base sm:text-lg text-[#3E4741] max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Ecozza Green Biochar is a carbon-rich soil conditioner with millions of microscopic pores. It stores water near plant roots, feeds friendly soil biology, and never decomposes.
              </p>

              {/* 3 Core Benefits with Warm Icons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2 text-left">
                <div className="flex items-center gap-3 bg-white/90 border border-[#E6DCC5] px-4 py-3 rounded-xl shadow-xs">
                  <div className="w-9 h-9 rounded-lg bg-[#FAF2E2] text-[#C58B24] flex items-center justify-center shrink-0">
                    <Droplets className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-heading font-bold text-sm text-[#1A1F1C]">Holds moisture</p>
                    <p className="text-xs text-[#5C6660]">Water 40% less</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-white/90 border border-[#E6DCC5] px-4 py-3 rounded-xl shadow-xs">
                  <div className="w-9 h-9 rounded-lg bg-[#EBF5EE] text-[#1E7E34] flex items-center justify-center shrink-0">
                    <Sprout className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-heading font-bold text-sm text-[#1A1F1C]">Feeds roots</p>
                    <p className="text-xs text-[#5C6660]">Shelters microbes</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-white/90 border border-[#E6DCC5] px-4 py-3 rounded-xl shadow-xs">
                  <div className="w-9 h-9 rounded-lg bg-[#F8ECE3] text-[#A05322] flex items-center justify-center shrink-0">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-heading font-bold text-sm text-[#1A1F1C]">Stays for years</p>
                    <p className="text-xs text-[#5C6660]">Does not decompose</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-3">
                <button
                  type="button"
                  onClick={onOpenProduct}
                  className="min-h-[52px] px-8 rounded-xl bg-[#0D3B26] hover:bg-[#072618] text-white font-heading font-bold text-base shadow-md shadow-[#0D3B26]/20 transition-all flex items-center gap-3 cursor-pointer group active:scale-[0.99]"
                >
                  <span>Shop biochar</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('how-to-apply')}
                  className="min-h-[52px] px-7 rounded-xl border-2 border-[#D8C9AA] bg-white hover:bg-[#FAF4E6] text-[#0D3B26] font-heading font-bold text-sm transition-colors cursor-pointer"
                >
                  How to apply
                </button>
              </div>

              {/* Trust Indicators Strip */}
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-[#525E57] font-medium">
                <span className="flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-[#C58B24]" />
                  Free pan-India delivery
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#1E7E34]" />
                  Cash on delivery available
                </span>
                <span className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#A05322]" />
                  100% natural plant carbon
                </span>
              </div>
            </div>

            {/* Right Product Photograph Showcase */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative max-w-sm sm:max-w-md w-full">
                {/* Golden Radial Halo */}
                <div className="absolute inset-0 m-auto w-72 h-72 sm:w-80 sm:h-80 bg-gradient-to-tr from-[#C58B24]/25 via-[#E8B84B]/20 to-transparent rounded-full blur-2xl -z-10" />

                {/* Main Product Card */}
                <div className="bg-gradient-to-b from-[#FFFFFF] via-[#FFFDF9] to-[#FAF3E4] rounded-3xl p-5 sm:p-6 border-2 border-[#EADBBF] shadow-xl">
                  <div className="relative rounded-2xl overflow-hidden bg-[#F2EDE1] aspect-[4/4.5] flex items-center justify-center">
                    <img
                      src="/images/biochar-soil-enhancer-front.jpg"
                      alt="Ecozza Green Biochar Soil Enhancer 500 g pouch"
                      className="w-full h-full object-cover"
                      loading="eager"
                    />
                  </div>

                  {/* Highlights Strip beneath the pouch */}
                  <div className="mt-4 pt-4 border-t border-[#E8DEC9] flex items-center justify-between">
                    <div>
                      <p className="font-heading font-extrabold text-lg text-[#0D3B26]">
                        Biochar Soil Enhancer
                      </p>
                      <p className="text-xs text-[#6B756E]">500 g, 1 kg, and 5 kg sizes</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-semibold uppercase text-[#8C5D1E]">From</span>
                      <p className="font-heading font-extrabold text-xl text-[#0D3B26]">₹149</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHAT IS BIOCHAR & THE SOIL SCIENCE */}
      <section id="why-biochar" className="py-16 sm:py-24 border-b border-[#E8DEC9] bg-[#FFFFFF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#8C5D1E] bg-[#FAF2E2] border border-[#E8CFA1] px-3.5 py-1.5 rounded-full">
              Nature Meets Science
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0D3B26] tracking-tight">
              What is biochar and why does soil need it?
            </h2>
            <p className="text-base text-[#4A544E] leading-relaxed">
              Biochar is pure, porous plant carbon created by heating clean crop residues without oxygen. Unlike compost or manure that break down within weeks, biochar forms a permanent microscopic carbon honeycomb in your soil.
            </p>
          </div>

          {/* Interactive Before vs After Soil Comparison */}
          <div className="bg-[#FCFAF5] rounded-3xl border-2 border-[#E8DEC9] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-[#E8DEC9] pb-5">
              <div>
                <h3 className="font-heading font-bold text-lg text-[#1A1F1C]">
                  Compare soil condition
                </h3>
                <p className="text-xs sm:text-sm text-[#5C6660]">
                  Click to see the structural transformation beneath the surface
                </p>
              </div>

              <div className="inline-flex p-1.5 rounded-2xl bg-[#EDE4D1] border border-[#D8C7A8]">
                <button
                  type="button"
                  onClick={() => setSoilView('with-biochar')}
                  className={`px-5 py-2.5 rounded-xl font-heading font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                    soilView === 'with-biochar'
                      ? 'bg-[#0D3B26] text-white shadow-sm'
                      : 'text-[#5C6660] hover:text-[#1A1F1C]'
                  }`}
                >
                  With Ecozza biochar
                </button>
                <button
                  type="button"
                  onClick={() => setSoilView('without-biochar')}
                  className={`px-5 py-2.5 rounded-xl font-heading font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                    soilView === 'without-biochar'
                      ? 'bg-[#8C461E] text-white shadow-sm'
                      : 'text-[#5C6660] hover:text-[#1A1F1C]'
                  }`}
                >
                  Without biochar
                </button>
              </div>
            </div>

            {/* Dynamic Comparison Cards */}
            {soilView === 'with-biochar' ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-[#F0F8F3] border-2 border-[#B7DEBF] rounded-2xl p-6 space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#0D3B26] text-[#E8B84B] flex items-center justify-center font-bold">
                    <Droplets className="w-5 h-5" />
                  </div>
                  <h4 className="font-heading font-bold text-base text-[#0D3B26]">
                    Porous moisture reservoir
                  </h4>
                  <p className="text-sm text-[#274B34] leading-relaxed">
                    Millions of micro-pores hold water at the root zone, keeping potted plants hydrated during harsh afternoon heat and reducing watering frequency.
                  </p>
                </div>

                <div className="bg-[#FAF2E2] border-2 border-[#E8CFA1] rounded-2xl p-6 space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#C58B24] text-white flex items-center justify-center font-bold">
                    <Layers className="w-5 h-5" />
                  </div>
                  <h4 className="font-heading font-bold text-base text-[#8C5D1E]">
                    Holds organic nutrients
                  </h4>
                  <p className="text-sm text-[#664213] leading-relaxed">
                    Negatively charged carbon surfaces latch onto essential minerals, preventing compost feeds and organic fertilizers from washing out of drainage holes.
                  </p>
                </div>

                <div className="bg-[#F4F9F5] border-2 border-[#C2E4CD] rounded-2xl p-6 space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#1E7E34] text-white flex items-center justify-center font-bold">
                    <Sprout className="w-5 h-5" />
                  </div>
                  <h4 className="font-heading font-bold text-base text-[#0D3B26]">
                    Permanent root aeration
                  </h4>
                  <p className="text-sm text-[#274B34] leading-relaxed">
                    Granules prevent heavy soil and red earth from turning rock-hard, giving feeder roots safe, sheltered tunnels to breathe and thrive.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-[#FAF1EC] border-2 border-[#EAC4B1] rounded-2xl p-6 space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#8C461E] text-white flex items-center justify-center font-bold">
                    <Droplets className="w-5 h-5" />
                  </div>
                  <h4 className="font-heading font-bold text-base text-[#8C461E]">
                    Rapid drying and evaporation
                  </h4>
                  <p className="text-sm text-[#5C3218] leading-relaxed">
                    Water either drains out immediately or bakes off in direct sunlight, leaving potted plant roots starved of moisture by noon.
                  </p>
                </div>

                <div className="bg-[#FAF1EC] border-2 border-[#EAC4B1] rounded-2xl p-6 space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#8C461E] text-white flex items-center justify-center font-bold">
                    <Layers className="w-5 h-5" />
                  </div>
                  <h4 className="font-heading font-bold text-base text-[#8C461E]">
                    Nutrients wash away
                  </h4>
                  <p className="text-sm text-[#5C3218] leading-relaxed">
                    Added manure or plant fertilizers leach through loose soil during heavy watering, wasting nutrition before root absorption.
                  </p>
                </div>

                <div className="bg-[#FAF1EC] border-2 border-[#EAC4B1] rounded-2xl p-6 space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#8C461E] text-white flex items-center justify-center font-bold">
                    <Sprout className="w-5 h-5" />
                  </div>
                  <h4 className="font-heading font-bold text-base text-[#8C461E]">
                    Hard soil compaction
                  </h4>
                  <p className="text-sm text-[#5C3218] leading-relaxed">
                    Without stable carbon granules, soil particles bind into hard blocks that suffocate delicate roots and stunt plant growth.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. HOW TO APPLY: 3 Practical Steps + Interactive Dosage Tabs */}
      <section id="how-to-apply" className="py-16 sm:py-24 border-b border-[#E8DEC9] bg-[#FAF5EB]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#8C5D1E] bg-[#FAF2E2] border border-[#E8CFA1] px-3.5 py-1.5 rounded-full">
              Application Guide
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0D3B26] tracking-tight">
              How to apply biochar
            </h2>
            <p className="text-base text-[#4E5751] max-w-2xl mx-auto">
              Follow these simple 3 steps to activate and apply biochar for your home plants, gardens, or farm plots.
            </p>
          </div>

          {/* 3 Step Application Method with Clear Icons */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1: Add water or nutrient-rich liquid */}
            <div className="bg-white rounded-2xl border-2 border-[#E8CFA1] p-6 space-y-4 shadow-xs hover:-translate-y-1 transition-all">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-[#FAF2E2] text-[#C58B24] flex items-center justify-center">
                  <Droplets className="w-6 h-6" />
                </div>
                <span className="w-8 h-8 rounded-full bg-[#0D3B26] text-[#E8B84B] font-heading font-extrabold text-sm flex items-center justify-center">
                  1
                </span>
              </div>
              <h3 className="font-heading font-bold text-lg text-[#1A1F1C]">
                Add water or nutrient-rich liquid
              </h3>
              <p className="text-sm text-[#4E5751] leading-relaxed">
                Take the required quantity of biochar granules in a container and add water or any nutrient-rich liquid (like compost tea, jeevamrut, or seaweed liquid) to charge the porous carbon pores.
              </p>
            </div>

            {/* Step 2: Mix for a few minutes */}
            <div className="bg-white rounded-2xl border-2 border-[#B7DEBF] p-6 space-y-4 shadow-xs hover:-translate-y-1 transition-all">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-[#EBF5EE] text-[#1E7E34] flex items-center justify-center">
                  <RotateCw className="w-6 h-6" />
                </div>
                <span className="w-8 h-8 rounded-full bg-[#C58B24] text-white font-heading font-extrabold text-sm flex items-center justify-center">
                  2
                </span>
              </div>
              <h3 className="font-heading font-bold text-lg text-[#1A1F1C]">
                Mix for a few minutes
              </h3>
              <p className="text-sm text-[#4E5751] leading-relaxed">
                Stir thoroughly for a few minutes to create an active, free-flowing mixture (slurry), or blend evenly into your moist potting soil or compost.
              </p>
            </div>

            {/* Step 3: Apply near roots */}
            <div className="bg-white rounded-2xl border-2 border-[#C2E4CD] p-6 space-y-4 shadow-xs hover:-translate-y-1 transition-all">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-[#EAF5ED] text-[#0D3B26] flex items-center justify-center">
                  <Sprout className="w-6 h-6" />
                </div>
                <span className="w-8 h-8 rounded-full bg-[#1E7E34] text-white font-heading font-extrabold text-sm flex items-center justify-center">
                  3
                </span>
              </div>
              <h3 className="font-heading font-bold text-lg text-[#1A1F1C]">
                Apply near roots
              </h3>
              <p className="text-sm text-[#4E5751] leading-relaxed">
                Apply the mixture gently around the root zone of the plant, water thoroughly, and let the biochar permanently lock moisture and nutrients near feeding roots.
              </p>
            </div>
          </div>

          {/* Interactive Dosage Calculator Tabs */}
          <div className="bg-white rounded-3xl border-2 border-[#E8CFA1] p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap gap-2 justify-center border-b border-[#E8DEC9] pb-5">
              <button
                type="button"
                onClick={() => setActiveTab('pots')}
                className={`px-5 py-3 rounded-xl font-heading font-bold text-sm transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'pots'
                    ? 'bg-[#0D3B26] text-white shadow-sm'
                    : 'bg-[#FAF5EB] text-[#4E5751] hover:bg-[#F2E8D5]'
                }`}
              >
                <Flower2 className="w-4 h-4" />
                <span>Pots and Balconies</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('shrubs')}
                className={`px-5 py-3 rounded-xl font-heading font-bold text-sm transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'shrubs'
                    ? 'bg-[#0D3B26] text-white shadow-sm'
                    : 'bg-[#FAF5EB] text-[#4E5751] hover:bg-[#F2E8D5]'
                }`}
              >
                <TreePine className="w-4 h-4" />
                <span>Shrubs and Fruit Trees</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('farm')}
                className={`px-5 py-3 rounded-xl font-heading font-bold text-sm transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'farm'
                    ? 'bg-[#0D3B26] text-white shadow-sm'
                    : 'bg-[#FAF5EB] text-[#4E5751] hover:bg-[#F2E8D5]'
                }`}
              >
                <Tractor className="w-4 h-4" />
                <span>Commercial Farms and Beds</span>
              </button>
            </div>

            {/* Selected Tab Content */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center pt-2">
              <div className="md:col-span-5 bg-[#FCFAF5] border-2 border-[#E8DEC9] rounded-2xl p-6 text-center space-y-2">
                <span
                  className={`inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${dosageInfo[activeTab].badgeColor}`}
                >
                  {dosageInfo[activeTab].category}
                </span>
                <p className="text-xs text-[#6B756E] pt-2">Recommended dosage</p>
                <p className="font-heading font-extrabold text-3xl sm:text-4xl text-[#0D3B26]">
                  {dosageInfo[activeTab].amount}
                </p>
                <p className="text-xs font-semibold text-[#8C5D1E]">
                  {dosageInfo[activeTab].frequency}
                </p>
              </div>

              <div className="md:col-span-7 space-y-4">
                <div className="space-y-1">
                  <h4 className="font-heading font-bold text-base text-[#1A1F1C]">
                    Application guidance
                  </h4>
                  <p className="text-sm text-[#4E5751] leading-relaxed">
                    {dosageInfo[activeTab].scoop}
                  </p>
                </div>

                <div className="bg-[#FAF2E2] border border-[#E8CFA1] rounded-xl p-4 flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-[#C58B24] shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-[#664213] leading-relaxed">
                    <strong className="font-bold">Grower benefit: </strong>
                    {dosageInfo[activeTab].benefit}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. WHO IT IS FOR: 3 Audience Cards */}
      <section className="py-16 sm:py-24 border-b border-[#E8DEC9] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#8C5D1E] bg-[#FAF2E2] border border-[#E8CFA1] px-3.5 py-1.5 rounded-full">
              Suitable for all growers
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0D3B26] tracking-tight">
              Who it is for
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-[#FAF5EB] rounded-2xl border-2 border-[#E8CFA1] p-6 sm:p-7 space-y-3 hover:-translate-y-1 transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#FAF2E2] text-[#C58B24] flex items-center justify-center">
                <Flower2 className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-bold text-lg text-[#1A1F1C]">Home gardeners</h3>
              <p className="text-sm text-[#4E5751] leading-relaxed">
                Protect terrace containers, kitchen vegetables, flowering roses, and indoor foliage from drying out during intense summer heat.
              </p>
            </div>

            <div className="bg-[#FAF5EB] rounded-2xl border-2 border-[#B7DEBF] p-6 sm:p-7 space-y-3 hover:-translate-y-1 transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#EBF5EE] text-[#1E7E34] flex items-center justify-center">
                <Sprout className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-bold text-lg text-[#1A1F1C]">
                Nurseries and landscapers
              </h3>
              <p className="text-sm text-[#4E5751] leading-relaxed">
                Improve seedling survival rates, increase potting mix water holding capacity, and anchor deep root systems in turf lawns.
              </p>
            </div>

            <div className="bg-[#FAF5EB] rounded-2xl border-2 border-[#EAC9AD] p-6 sm:p-7 space-y-3 hover:-translate-y-1 transition-all">
              <div className="w-12 h-12 rounded-xl bg-[#FDF4ED] text-[#8C461E] flex items-center justify-center">
                <Tractor className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-bold text-lg text-[#1A1F1C]">
                Farmers and orchardists
              </h3>
              <p className="text-sm text-[#4E5751] leading-relaxed">
                Rebuild depleted soil carbon, maximize organic fertilizer efficiency, and safeguard subsoil moisture through dry periods.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. SMALL PRODUCT TEASER: ONE Compact Card with Pouch Photo */}
      <section className="py-16 sm:py-24 border-b border-[#E8DEC9] bg-[#FAF5EB]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#8C5D1E] bg-[#FAF2E2] border border-[#E8CFA1] px-3.5 py-1.5 rounded-full">
              Get Started Today
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0D3B26]">
              Ecozza Green Biochar Soil Enhancer
            </h2>
          </div>

          <div className="bg-white rounded-3xl border-2 border-[#EADBBF] p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center gap-6 text-left">
            <a
              href="/product/biochar-soil-enhancer"
              onClick={(e) => {
                e.preventDefault()
                onOpenProduct()
              }}
              className="shrink-0 rounded-2xl overflow-hidden border-2 border-[#E8DEC9] bg-[#FAF5EB] group"
            >
              <img
                src="/images/biochar-soil-enhancer-front.jpg"
                alt="Ecozza Green biochar soil enhancer pouch"
                className="w-32 h-32 sm:w-36 sm:h-36 object-cover group-hover:scale-105 transition-transform"
                loading="lazy"
              />
            </a>

            <div className="flex-1 space-y-2">
              <a
                href="/product/biochar-soil-enhancer"
                onClick={(e) => {
                  e.preventDefault()
                  onOpenProduct()
                }}
                className="font-heading font-bold text-xl text-[#0D3B26] hover:text-[#C58B24] transition-colors block"
              >
                Biochar Soil Enhancer
              </a>
              <p className="text-sm text-[#4E5751] leading-relaxed">
                Available in 500 g pouch, 1 kg pouch, and 5 kg bag. 100% natural, free pan-India delivery, cash on delivery available.
              </p>
              <div className="pt-1 flex items-baseline gap-2.5">
                <span className="font-heading font-extrabold text-2xl text-[#0D3B26]">
                  Starting at ₹149
                </span>
                <span className="text-xs font-medium text-[#7A857E]">for 500 g pouch</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenProduct}
              className="w-full sm:w-auto min-h-[48px] px-7 rounded-xl bg-[#0D3B26] hover:bg-[#072618] text-white font-heading font-bold text-sm shadow-md shadow-[#0D3B26]/15 transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              <span>View product</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 6. SHORT FAQ AND B2B BULK LINE */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="font-heading text-3xl font-extrabold text-[#0D3B26]">
              Frequently asked questions
            </h2>
            <p className="text-sm text-[#4E5751]">
              Common questions from home gardeners, landscapers, and farmers.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div
                  key={idx}
                  className="bg-[#FCFAF5] rounded-xl border-2 border-[#E8DEC9] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full min-h-[52px] px-5 py-4 text-left flex items-center justify-between gap-4 text-sm sm:text-base font-bold text-[#1A1F1C] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-[#0D3B26] shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-[#8C5D1E] shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-sm text-[#4E5751] leading-relaxed border-t border-[#E8DEC9]">
                      {item.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* B2B Commercial Line */}
          <div className="pt-6 text-center text-sm text-[#4E5751] bg-[#FAF5EB] p-5 rounded-2xl border border-[#E8DEC9]">
            <span>Need commercial quantities (25 kg bags or metric ton truckloads) for your farm or nursery? </span>
            <button
              type="button"
              onClick={onOpenB2B}
              className="font-bold text-[#0D3B26] underline hover:text-[#C58B24] inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Request B2B bulk quote</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
