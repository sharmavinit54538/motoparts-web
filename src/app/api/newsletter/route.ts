import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const email = String(body.email || '').trim().toLowerCase()
    if (!email.includes('@') || !email.includes('.')) {
      return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 })
    }
    const db = getDb()
    db.prepare('INSERT OR IGNORE INTO newsletter_subscribers (id, email, created_at) VALUES (?, ?, ?)').run(
      `sub-${crypto.randomUUID()}`,
      email,
      new Date().toISOString()
    )
    return NextResponse.json({ ok: true, message: 'Subscribed to MOTOPARTS rider updates & deals!' })
  } catch {
    return NextResponse.json({ error: 'Failed to subscribe' }, { status: 500 })
  }
}
