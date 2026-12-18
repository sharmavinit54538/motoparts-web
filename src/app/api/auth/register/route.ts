import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import {
  GUEST_COOKIE,
  attachSessionCookie,
  createSession,
  hashPassword,
  mergeGuestDataToUser,
} from '@/lib/auth-server'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const name = String(body.name || '').trim()
    const email = String(body.email || '').trim().toLowerCase()
    const phone = String(body.phone || '').trim()
    const password = String(body.password || '')

    if (name.length < 2) {
      return NextResponse.json({ error: 'Please enter your full name' }, { status: 400 })
    }
    if (!email.includes('@') || !email.includes('.')) {
      return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 })
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
    }

    const db = getDb()
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists' }, { status: 409 })
    }

    const userId = `usr-${crypto.randomUUID()}`
    const now = new Date().toISOString()
    db.prepare(
      'INSERT INTO users (id, name, email, phone, password_hash, role, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(userId, name, email, phone, hashPassword(password), 'customer', 'active', now)

    const guestId = cookies().get(GUEST_COOKIE)?.value
    mergeGuestDataToUser(guestId, userId)

    const { token, expiresAt } = createSession(userId)
    const user = { id: userId, name, email, phone, role: 'customer' as const, status: 'active' as const }
    const res = NextResponse.json({ user })
    attachSessionCookie(res, token, expiresAt)
    return res
  } catch {
    return NextResponse.json({ error: 'Failed to create account' }, { status: 500 })
  }
}
