import type { Product, ProductVariant } from '@/components/ProductDetail'

export interface CanonicalPackMeta {
  weightKg: number
  title: string
  shortLabel: string
  packagingType: string
  price: number
  compareAtPrice: number
  sku: string
  defaultStock: number
  badge?: 'Most popular' | 'Best value' | 'Most Popular' | 'Best Value'
  idealFor: string
}

export const CANONICAL_PACKS: CanonicalPackMeta[] = [
  {
    weightKg: 0.5,
    title: '500 g Pouch',
    shortLabel: '500 g',
    packagingType: 'Resealable Pouch',
    price: 149,
    compareAtPrice: 199,
    sku: 'EG-BSE-500G',
    defaultStock: 150,
    idealFor: '5-10 small pots or indoor plants',
  },
  {
    weightKg: 1,
    title: '1 kg Pouch',
    shortLabel: '1 kg',
    packagingType: 'Resealable Pouch',
    price: 200,
    compareAtPrice: 249,
    sku: 'EG-BSE-1KG',
    defaultStock: 120,
    badge: 'Most popular',
    idealFor: 'Terrace and kitchen gardens',
  },
  {
    weightKg: 5,
    title: '5 kg Bag',
    shortLabel: '5 kg',
    packagingType: 'Heavy-Duty Woven Bag',
    price: 799,
    compareAtPrice: 999,
    sku: 'EG-BSE-5KG',
    defaultStock: 80,
    badge: 'Best value',
    idealFor: 'Raised beds, trees and nurseries',
  },
]

export const BIOCHAR_PRODUCT: Product = {
  id: 'prod-biochar-soil-enhancer',
  name: 'Biochar Soil Enhancer',
  slug: 'biochar-soil-enhancer',
  category: 'Soil conditioner',
  tagline: 'Pure plant carbon to help your soil hold water and life',
  shortDescription:
    'A carbon-rich, porous soil conditioner that improves soil structure, helps hold moisture, and supports plant growth across home gardens, nurseries, and farms.',
  description: `Biochar Soil Enhancer is a porous soil conditioner crafted from clean agricultural biomass. Its microscopic honeycomb structure aerates compact soils, helps hold moisture around roots during hot dry spells, shelters beneficial soil microbes, and keeps carbon stable in the ground for years.`,
  gstRatePercentage: 5,
  scoopSizeGrams: 50,
  dosePerPotGrams: 100,
  dosePerTreeGrams: 500,
  imagesList: [
    '/images/biochar-soil-enhancer-front.jpg',
    '/images/biochar-soil-enhancer-back.jpg',
    '/images/biochar-hero.jpg',
  ],
  variants: CANONICAL_PACKS.map((pack) => ({
    id: `v-bse-${pack.shortLabel.replace(/\s+/g, '').toLowerCase()}`,
    title: pack.title,
    weightKg: pack.weightKg,
    price: pack.price,
    compareAtPrice: pack.compareAtPrice,
    stockQuantity: pack.defaultStock,
    sku: pack.sku,
    isBulkQuoteOnly: false,
    isActive: true,
  })),
}

export function getPackMeta(weightKg: number): CanonicalPackMeta | undefined {
  return CANONICAL_PACKS.find((p) => Math.abs(p.weightKg - weightKg) < 0.05)
}

export function formatPricePerKg(price: number, weightKg: number): number {
  if (!weightKg || weightKg <= 0) return price
  return Math.round(price / weightKg)
}

/**
 * Merges live product & stock data from `/api/products` with the 3 canonical pack sizes
 * so live inventory counts and backend variant IDs are preserved even if the database
 * only has the initial seeded variant.
 */
export function normalizeSingleProduct(apiProducts: Product[]): Product {
  const apiProduct =
    apiProducts.find((p) => p.slug === 'biochar-soil-enhancer') || apiProducts[0]

  if (!apiProduct) return BIOCHAR_PRODUCT

  const apiVariants = apiProduct.variants || []

  const mergedVariants: ProductVariant[] = CANONICAL_PACKS.map((pack) => {
    const matched = apiVariants.find(
      (v) =>
        Math.abs((v.weightKg || 0) - pack.weightKg) < 0.05 ||
        (v.sku && v.sku.toUpperCase() === pack.sku)
    )

    return {
      id: matched?.id || `v-bse-${pack.shortLabel.replace(/\s+/g, '').toLowerCase()}`,
      productId: apiProduct.id,
      title: pack.title,
      weightKg: pack.weightKg,
      price: pack.price,
      compareAtPrice: pack.compareAtPrice,
      sku: matched?.sku || pack.sku,
      stockQuantity:
        matched?.stockQuantity !== undefined ? matched.stockQuantity : pack.defaultStock,
      isBulkQuoteOnly: false,
      isActive: matched?.isActive ?? true,
    }
  })

  const images =
    apiProduct.imagesList && apiProduct.imagesList.length > 0
      ? Array.from(new Set([...apiProduct.imagesList, '/images/biochar-hero.jpg']))
      : BIOCHAR_PRODUCT.imagesList

  return {
    ...BIOCHAR_PRODUCT,
    ...apiProduct,
    name: 'Biochar Soil Enhancer',
    imagesList: images,
    variants: mergedVariants,
  }
}
