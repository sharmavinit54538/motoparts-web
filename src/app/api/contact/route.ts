import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const name = String(body.name || '').trim()
    const email = String(body.email || '').trim().toLowerCase()
    const message = String(body.message || '').trim()
    if (name.length < 2 || !email.includes('@') || message.length < 5) {
      return NextResponse.json({ error: 'Please fill name, valid email, and message' }, { status: 400 })
    }
    const db = getDb()
    db.prepare('INSERT INTO contact_messages (id, name, email, message, created_at) VALUES (?, ?, ?, ?, ?)').run(
      `msg-${crypto.randomUUID()}`,
      name,
      email,
      message,
      new Date().toISOString()
    )
    return NextResponse.json({ ok: true, message: 'Message received! Our rider support team will reply shortly.' })
  } catch {
    return NextResponse.json({ error: 'Failed to submit contact form' }, { status: 500 })
  }
}
