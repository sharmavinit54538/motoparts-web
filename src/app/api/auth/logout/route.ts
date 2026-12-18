import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { SESSION_COOKIE, deleteSession } from '@/lib/auth-server'

export async function POST() {
  const token = cookies().get(SESSION_COOKIE)?.value
  if (token) {
    deleteSession(token)
  }
  const res = NextResponse.json({ ok: true })
  res.cookies.set(SESSION_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 })
  return res
}
