import { NextRequest, NextResponse } from 'next/server'
import {
  createSessionToken,
  sessionCookieOptions,
  verifyDashboardCredentials,
} from '@/lib/zubairAuth'
import { rateLimited } from '@/lib/formGuard'

export async function POST(request: NextRequest) {
  try {
    if (rateLimited(request, 'login', 20, 15 * 60 * 1000)) {
      return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 })
    }

    const body = await request.json()
    const email = String(body.email || '')
    const password = String(body.password || '')

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 })
    }

    if (!verifyDashboardCredentials(email, password)) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
    }

    const token = createSessionToken(email.trim().toLowerCase())
    const res = NextResponse.json({ ok: true })
    const cookie = sessionCookieOptions(token)
    res.cookies.set(cookie.name, cookie.value, cookie)
    return res
  } catch (err) {
    console.error('[zubair/login]', err)
    return NextResponse.json({ error: 'Login failed. Check server configuration.' }, { status: 500 })
  }
}
