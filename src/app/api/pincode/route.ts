import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export const dynamic = 'force-dynamic'

const REGION_BY_PIN_PREFIX: Record<string, { city: string; zone: string; etaDays: number; hubCode: string }> = {
  '1': { city: 'Delhi NCR / North', zone: 'North India', etaDays: 2, hubCode: 'DEL-03' },
  '2': { city: 'Uttar Pradesh / Uttarakhand', zone: 'North India', etaDays: 3, hubCode: 'DEL-03' },
  '3': { city: 'Rajasthan / Gujarat', zone: 'West India', etaDays: 3, hubCode: 'PUN-02' },
  '4': { city: 'Maharashtra / Goa / MP', zone: 'West India', etaDays: 2, hubCode: 'PUN-02' },
  '5': { city: 'Bengaluru / Hyderabad / South', zone: 'South India', etaDays: 1, hubCode: 'BLR-01' },
  '6': { city: 'Chennai / Kerala', zone: 'South India', etaDays: 2, hubCode: 'CHN-04' },
  '7': { city: 'East / Odisha / WB', zone: 'East India', etaDays: 3, hubCode: 'CHN-04' },
  '8': { city: 'Bihar / Jharkhand', zone: 'East India', etaDays: 4, hubCode: 'DEL-03' },
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const code = (searchParams.get('code') || '').trim()

  if (!/^[1-8]\d{5}$/.test(code)) {
    return NextResponse.json(
      { serviceable: false, error: 'Please enter a valid 6-digit serviceable Indian PIN code.' },
      { status: 400 }
    )
  }

  const region = REGION_BY_PIN_PREFIX[code[0]]
  const db = getDb()
  const hub = db.prepare('SELECT name, city FROM warehouses WHERE code = ?').get(region.hubCode) as
    | { name: string; city: string }
    | undefined

  return NextResponse.json({
    serviceable: true,
    pincode: code,
    city: region.city,
    hubName: hub?.name || `${region.zone} Hub`,
    hubCity: hub?.city || region.city,
    etaText:
      region.etaDays === 1
        ? `Next-day delivery to ${code} from ${hub?.city || 'Bengaluru'} · COD eligible`
        : `Delivery to ${code} in ${region.etaDays}–${region.etaDays + 1} days via ${hub?.name || region.zone} · COD eligible`,
    etaDays: region.etaDays,
  })
}
