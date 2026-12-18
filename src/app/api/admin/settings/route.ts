import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth-server'
import { getStoreSettings } from '@/lib/catalog-server'
import { getDb } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json({ settings: getStoreSettings() })
}

export async function PUT(req: Request) {
  const user = getSessionUser()
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
  }
  try {
    const body = await req.json()
    const db = getDb()
    const updates: Array<[string, string]> = [
      ['storeName', String(body.storeName || 'MOTOPARTS India').trim()],
      ['currency', String(body.currency || 'INR').trim()],
      ['freeShippingThreshold', String(Math.max(0, Number(body.freeShippingThreshold ?? 1999)))],
      ['supportEmail', String(body.supportEmail || 'support@motoparts.in').trim()],
      ['supportPhone', String(body.supportPhone || '1800-102-6686').trim()],
      ['officeAddress', String(body.officeAddress || '').trim()],
    ]
    const stmt = db.prepare(
      'INSERT INTO store_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
    )
    for (const [k, v] of updates) {
      stmt.run(k, v)
    }
    return NextResponse.json({ ok: true, settings: getStoreSettings() })
  } catch {
    return NextResponse.json({ error: 'Failed to update store settings' }, { status: 500 })
  }
}
