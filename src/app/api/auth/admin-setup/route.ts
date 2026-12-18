import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { attachSessionCookie, createSession, hasAnyAdminUser, hashPassword } from '@/lib/auth-server'

export async function POST(req: Request) {
  try {
    if (hasAnyAdminUser()) {
      return NextResponse.json({ error: 'An admin account already exists. Please sign in.' }, { status: 403 })
    }
    const body = await req.json()
    const name = String(body.name || '').trim()
    const email = String(body.email || '').trim().toLowerCase()
    const phone = String(body.phone || '').trim()
    const password = String(body.password || '')

    if (name.length < 2 || !email.includes('@') || password.length < 8) {
      return NextResponse.json(
        { error: 'Provide valid name, email, and password (minimum 8 characters).' },
        { status: 400 }
      )
    }

    const db = getDb()
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
    if (existing) {
      return NextResponse.json({ error: 'Email already registered as a customer' }, { status: 409 })
    }

    const userId = `adm-${crypto.randomUUID()}`
    const now = new Date().toISOString()
    db.prepare(
      'INSERT INTO users (id, name, email, phone, password_hash, role, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(userId, name, email, phone, hashPassword(password), 'admin', 'active', now)

    const { token, expiresAt } = createSession(userId)
    const user = { id: userId, name, email, phone, role: 'admin' as const, status: 'active' as const }
    const res = NextResponse.json({ user })
    attachSessionCookie(res, token, expiresAt)
    return res
  } catch {
    return NextResponse.json({ error: 'Failed to initialize admin account' }, { status: 500 })
  }
}
