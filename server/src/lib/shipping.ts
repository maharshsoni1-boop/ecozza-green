import { prisma } from './prisma.js'

export interface ShippingRateResult {
  shippingFee: number
  isFreeShipping: boolean
  serviceable: boolean
  isCodAvailable: boolean
  deliveryTatDays: number
  carrierName: string
  zone?: string
  city?: string
  state?: string
  localities?: string[]
}

export interface ShippingProvider {
  getShippingRate(pincode: string, weightKg: number, subtotal: number): Promise<ShippingRateResult>
}

export interface ZoneConfig {
  name: string
  tatDays: number
  rate0_5Kg: number
  rate1Kg: number
  rate2Kg: number
  perExtraKg: number
}

export interface ShippingRatesConfig {
  freeShippingThreshold: number
  zones: Record<'A' | 'B' | 'C' | 'D', ZoneConfig>
}

const DEFAULT_RATES_CONFIG: ShippingRatesConfig = {
  freeShippingThreshold: 1499,
  zones: {
    A: { name: 'Zone A (Gujarat Local)', tatDays: 2, rate0_5Kg: 45, rate1Kg: 60, rate2Kg: 85, perExtraKg: 25 },
    B: { name: 'Zone B (West & Neighboring)', tatDays: 3, rate0_5Kg: 60, rate1Kg: 80, rate2Kg: 115, perExtraKg: 35 },
    C: { name: 'Zone C (National)', tatDays: 5, rate0_5Kg: 75, rate1Kg: 105, rate2Kg: 150, perExtraKg: 45 },
    D: { name: 'Zone D (North-East, J&K & Islands)', tatDays: 7, rate0_5Kg: 110, rate1Kg: 150, rate2Kg: 210, perExtraKg: 60 },
  },
}

const SHIPPING_SETTING_KEY = 'shipping_zone_rates'

export async function getShippingRatesConfig(): Promise<ShippingRatesConfig> {
  try {
    const setting = await prisma.systemSetting.findUnique({ where: { key: SHIPPING_SETTING_KEY } })
    if (setting?.value) {
      const parsed = JSON.parse(setting.value)
      if (parsed?.zones?.A && parsed?.zones?.B && parsed?.zones?.C && parsed?.zones?.D) {
        return {
          freeShippingThreshold: Number(parsed.freeShippingThreshold ?? DEFAULT_RATES_CONFIG.freeShippingThreshold),
          zones: parsed.zones,
        }
      }
    }
  } catch {
    // Fallback to default rates
  }
  return DEFAULT_RATES_CONFIG
}

export async function updateShippingRatesConfig(config: ShippingRatesConfig): Promise<ShippingRatesConfig> {
  await prisma.systemSetting.upsert({
    where: { key: SHIPPING_SETTING_KEY },
    update: { value: JSON.stringify(config), description: 'Zone + Weight delivery rate configuration' },
    create: { key: SHIPPING_SETTING_KEY, value: JSON.stringify(config), description: 'Zone + Weight delivery rate configuration' },
  })
  return config
}

function resolveZoneKey(pincode: string): 'A' | 'B' | 'C' | 'D' {
  const prefix2 = parseInt(pincode.slice(0, 2), 10)
  const prefix3 = parseInt(pincode.slice(0, 3), 10)

  if (prefix3 === 744 || prefix3 === 682 || prefix2 === 18 || prefix2 === 19 || prefix2 === 78 || prefix2 === 79) {
    return 'D'
  }
  if (prefix2 >= 36 && prefix2 <= 39) {
    return 'A'
  }
  if ((prefix2 >= 30 && prefix2 <= 34) || (prefix2 >= 40 && prefix2 <= 49)) {
    return 'B'
  }
  return 'C'
}

function calculateZoneWeightFee(zone: ZoneConfig, weightKg: number): number {
  const w = Math.max(weightKg, 0.5)
  if (w <= 0.5) return zone.rate0_5Kg
  if (w <= 1) return zone.rate1Kg
  if (w <= 2) return zone.rate2Kg
  return zone.rate2Kg + Math.ceil(w - 2) * zone.perExtraKg
}

class ManualZoneShippingProvider implements ShippingProvider {
  async getShippingRate(pincode: string, weightKg: number, subtotal: number): Promise<ShippingRateResult> {
    const pin = pincode.trim()
    const config = await getShippingRatesConfig()
    const zone = config.zones[resolveZoneKey(pin)]

    // Lookup official city, state & localities via India Post public API (non-blocking 3s timeout)
    let postCity: string | undefined
    let postState: string | undefined
    let localities: string[] = []

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 3000)
      const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`, {
        signal: controller.signal,
      })
      clearTimeout(timeoutId)

      if (res.ok) {
        const json = (await res.json()) as any[]
        const entry = Array.isArray(json) ? json[0] : null
        if (entry?.Status === 'Success' && Array.isArray(entry.PostOffice) && entry.PostOffice.length > 0) {
          const offices = entry.PostOffice
          postCity = offices[0].District || offices[0].Block
          postState = offices[0].State
          localities = Array.from(new Set(offices.map((o: any) => o.Name).filter(Boolean))) as string[]
        }
      }
    } catch {
      // Fallback to DB record below if India Post API is slow or unavailable
    }

    const pinRecord = await prisma.pincodeServiceability
      .findUnique({
        where: { pincode: pin },
      })
      .catch(() => null)

    const isFreeShipping = subtotal >= config.freeShippingThreshold
    const shippingFee = isFreeShipping ? 0 : calculateZoneWeightFee(zone, weightKg)

    return {
      shippingFee,
      isFreeShipping,
      serviceable: pinRecord ? pinRecord.isServiceable : true,
      isCodAvailable: pinRecord ? pinRecord.isCodAvailable : false,
      deliveryTatDays: pinRecord ? pinRecord.deliveryTatDays : zone.tatDays,
      carrierName: 'Standard Courier Dispatch',
      zone: zone.name,
      city: postCity || pinRecord?.city || undefined,
      state: postState || pinRecord?.state || undefined,
      localities,
    }
  }
}

export const shippingService: ShippingProvider = new ManualZoneShippingProvider()
