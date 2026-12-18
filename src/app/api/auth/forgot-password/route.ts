import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { hashPassword } from '@/lib/auth-server'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const action = String(body.action || 'request')
    const email = String(body.email || '').trim().toLowerCase()
    if (!email.includes('@')) {
      return NextResponse.json({ error: 'Enter a valid email address' }, { status: 400 })
    }

    const db = getDb()

    if (action === 'request') {
      const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
      if (!user) {
        return NextResponse.json({ error: 'No registered account found for this email' }, { status: 404 })
      }
      const code = String(crypto.randomInt(100000, 999999))
      const now = new Date()
      const expiresAt = new Date(now.getTime() + 10 * 60 * 1000)
      db.prepare('DELETE FROM otp_codes WHERE email = ? AND purpose = ?').run(email, 'reset')
      db.prepare(
        'INSERT INTO otp_codes (id, email, code, purpose, expires_at, used, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)'
      ).run(`otp-${crypto.randomUUID()}`, email, code, 'reset', expiresAt.toISOString(), now.toISOString())

      // Send via configured webhook/mailer or log to server console in non-SMTP deployments
      if (process.env.OTP_WEBHOOK_URL) {
        await fetch(process.env.OTP_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, code, purpose: 'password_reset' }),
        }).catch(() => undefined)
      } else {
        console.info(`[MOTOPARTS] Password reset OTP for ${email}: ${code} (expires in 10m)`)
      }

      return NextResponse.json({
        ok: true,
        message: 'Verification code generated and sent to your registered channel.',
      })
    }

    if (action === 'reset') {
      const code = String(body.otp || '').trim()
      const newPassword = String(body.newPassword || '')
      if (newPassword.length < 6) {
        return NextResponse.json({ error: 'New password must be at least 6 characters' }, { status: 400 })
      }

      const otpRow = db
        .prepare(
          'SELECT id, code, expires_at, used FROM otp_codes WHERE email = ? AND purpose = ? ORDER BY created_at DESC LIMIT 1'
        )
        .get(email, 'reset') as { id: string; code: string; expires_at: string; used: number } | undefined

      if (!otpRow || otpRow.used === 1 || otpRow.code !== code) {
        return NextResponse.json({ error: 'Invalid verification code' }, { status: 400 })
      }
      if (new Date(otpRow.expires_at).getTime() < Date.now()) {
        return NextResponse.json({ error: 'Verification code expired' }, { status: 400 })
      }

      db.exec('BEGIN')
      try {
        db.prepare('UPDATE otp_codes SET used = 1 WHERE id = ?').run(otpRow.id)
        db.prepare('UPDATE users SET password_hash = ? WHERE email = ?').run(hashPassword(newPassword), email)
        db.exec('COMMIT')
      } catch (e) {
        db.exec('ROLLBACK')
        throw e
      }

      return NextResponse.json({ ok: true, message: 'Password updated successfully. You can sign in now.' })
    }

    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 })
  } catch {
    return NextResponse.json({ error: 'Password reset failed' }, { status: 500 })
  }
}
