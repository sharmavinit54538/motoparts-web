import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import { getDb } from './db'

export const SESSION_COOKIE = 'motoparts_session'
export const GUEST_COOKIE = 'motoparts_guest'

export interface AuthUser {
  id: string
  name: string
  email: string
  phone: string
  role: 'customer' | 'admin'
  status: 'active' | 'blocked'
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':')
  if (parts.length !== 2) return false
  const [salt, keyHex] = parts
  const derived = crypto.scryptSync(password, salt, 64)
  const expected = Buffer.from(keyHex, 'hex')
  if (derived.length !== expected.length) return false
  return crypto.timingSafeEqual(derived, expected)
}

export function createSession(userId: string): { token: string; expiresAt: Date } {
  const db = getDb()
  const token = crypto.randomBytes(32).toString('hex')
  const now = new Date()
  const expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
  db.prepare('INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').run(
    token,
    userId,
    expiresAt.toISOString(),
    now.toISOString()
  )
  return { token, expiresAt }
}

export function deleteSession(token: string) {
  const db = getDb()
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token)
}

export function getSessionUser(): AuthUser | null {
  try {
    const cookieStore = cookies()
    const token = cookieStore.get(SESSION_COOKIE)?.value
    if (!token) return null
    const db = getDb()
    const row = db
      .prepare(
        `SELECT u.id, u.name, u.email, u.phone, u.role, u.status, s.expires_at
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token = ?`
      )
      .get(token) as (AuthUser & { expires_at: string }) | undefined

    if (!row) return null
    if (new Date(row.expires_at).getTime() < Date.now()) {
      deleteSession(token)
      return null
    }
    if (row.status === 'blocked') return null
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      role: row.role,
      status: row.status,
    }
  } catch {
    return null
  }
}

export function hasAnyAdminUser(): boolean {
  const db = getDb()
  const row = db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'admin'").get() as { count: number }
  return row.count > 0
}

export function getReadOwnerId(): string | null {
  const user = getSessionUser()
  if (user) return user.id
  try {
    const guestId = cookies().get(GUEST_COOKIE)?.value
    return guestId ? `guest:${guestId}` : null
  } catch {
    return null
  }
}

export function getOrCreateOwnerId(): { ownerId: string; newGuestId?: string } {
  const user = getSessionUser()
  if (user) return { ownerId: user.id }
  const existingGuest = cookies().get(GUEST_COOKIE)?.value
  if (existingGuest) return { ownerId: `guest:${existingGuest}` }
  const newGuestId = crypto.randomUUID()
  return { ownerId: `guest:${newGuestId}`, newGuestId }
}

export function attachGuestCookie(res: { cookies: ReturnType<typeof cookies> } | { cookies: { set: Function } }, guestId?: string) {
  if (!guestId) return
  res.cookies.set(GUEST_COOKIE, guestId, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 90,
  })
}

export function attachSessionCookie(res: { cookies: { set: Function } }, token: string, expiresAt: Date) {
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  })
}

export function mergeGuestDataToUser(guestId: string | undefined, userId: string) {
  if (!guestId) return
  const guestOwner = `guest:${guestId}`
  const db = getDb()
  db.exec('BEGIN')
  try {
    // Merge cart items
    const guestCart = db.prepare('SELECT * FROM cart_items WHERE owner_id = ?').all(guestOwner) as Array<{
      id: string
      product_id: string
      quantity: number
      saved_for_later: number
      added_at: string
    }>
    for (const item of guestCart) {
      const existing = db
        .prepare('SELECT id, quantity FROM cart_items WHERE owner_id = ? AND product_id = ? AND saved_for_later = ?')
        .get(userId, item.product_id, item.saved_for_later) as { id: string; quantity: number } | undefined
      if (existing) {
        db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(
          existing.quantity + item.quantity,
          existing.id
        )
        db.prepare('DELETE FROM cart_items WHERE id = ?').run(item.id)
      } else {
        db.prepare('UPDATE cart_items SET owner_id = ? WHERE id = ?').run(userId, item.id)
      }
    }

    // Merge wishlist
    const guestWish = db.prepare('SELECT product_id, created_at FROM wishlists WHERE owner_id = ?').all(guestOwner) as Array<{
      product_id: string
      created_at: string
    }>
    for (const w of guestWish) {
      db.prepare('INSERT OR IGNORE INTO wishlists (owner_id, product_id, created_at) VALUES (?, ?, ?)').run(
        userId,
        w.product_id,
        w.created_at
      )
    }
    db.prepare('DELETE FROM wishlists WHERE owner_id = ?').run(guestOwner)

    // Merge garage bikes
    const userBikeCount = (
      db.prepare('SELECT COUNT(*) AS count FROM garage_bikes WHERE owner_id = ?').get(userId) as { count: number }
    ).count
    if (userBikeCount > 0) {
      db.prepare('UPDATE garage_bikes SET is_primary = 0 WHERE owner_id = ?').run(guestOwner)
    }
    db.prepare('UPDATE garage_bikes SET owner_id = ? WHERE owner_id = ?').run(userId, guestOwner)

    // Merge coupon / pincode meta if user has none
    const guestMeta = db.prepare('SELECT * FROM owner_meta WHERE owner_id = ?').get(guestOwner) as
      | { coupon_code: string | null; delivery_location: string; delivery_pincode: string }
      | undefined
    if (guestMeta) {
      const userMeta = db.prepare('SELECT * FROM owner_meta WHERE owner_id = ?').get(userId) as
        | { coupon_code: string | null }
        | undefined
      if (!userMeta) {
        db.prepare(
          'INSERT INTO owner_meta (owner_id, coupon_code, delivery_location, delivery_pincode) VALUES (?, ?, ?, ?)'
        ).run(userId, guestMeta.coupon_code, guestMeta.delivery_location, guestMeta.delivery_pincode)
      } else if (!userMeta.coupon_code && guestMeta.coupon_code) {
        db.prepare('UPDATE owner_meta SET coupon_code = ? WHERE owner_id = ?').run(guestMeta.coupon_code, userId)
      }
      db.prepare('DELETE FROM owner_meta WHERE owner_id = ?').run(guestOwner)
    }

    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}
