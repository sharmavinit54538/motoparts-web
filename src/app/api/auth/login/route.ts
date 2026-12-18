import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import {
  GUEST_COOKIE,
  attachSessionCookie,
  createSession,
  mergeGuestDataToUser,
  verifyPassword,
} from '@/lib/auth-server'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const email = String(body.email || '').trim().toLowerCase()
    const password = String(body.password || '')

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
    }

    const db = getDb()
    const row = db
      .prepare('SELECT id, name, email, phone, password_hash, role, status FROM users WHERE email = ?')
      .get(email) as
      | {
          id: string
          name: string
          email: string
          phone: string
          password_hash: string
          role: 'customer' | 'admin'
          status: 'active' | 'blocked'
        }
      | undefined

    if (!row || !verifyPassword(password, row.password_hash)) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }
    if (row.status === 'blocked') {
      return NextResponse.json({ error: 'This account is suspended. Contact support.' }, { status: 403 })
    }

    const guestId = cookies().get(GUEST_COOKIE)?.value
    mergeGuestDataToUser(guestId, row.id)

    const { token, expiresAt } = createSession(row.id)
    const user = {
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      role: row.role,
      status: row.status,
    }
    const res = NextResponse.json({ user })
    attachSessionCookie(res, token, expiresAt)
    return res
  } catch {
    return NextResponse.json({ error: 'Sign in failed' }, { status: 500 })
  }
}
