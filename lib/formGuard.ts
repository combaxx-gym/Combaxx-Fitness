import { NextRequest, NextResponse } from 'next/server'

const hits = new Map<string, { count: number; resetAt: number }>()

// shortcut: counts live in one server instance's memory, move to a shared store or a Vercel Firewall rule if spam gets through
export function rateLimited(request: NextRequest, bucket: string, max: number, windowMs: number) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  const key = `${bucket}:${ip}`
  const now = Date.now()
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k)
  }
  const row = hits.get(key)
  if (!row || row.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + windowMs })
    return false
  }
  row.count += 1
  return row.count > max
}

/** Call first in every public form route; returns the response to send when the request must be refused. */
export function refuseSpam(request: NextRequest): NextResponse | null {
  // Browsers always send Origin on a form POST; simple spam scripts do not
  const origin = request.headers.get('origin')
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get('host')) {
    return NextResponse.json({ error: 'Please submit this form from our website.' }, { status: 403 })
  }
  if (Number(request.headers.get('content-length')) > 64 * 1024) {
    return NextResponse.json({ error: 'Your message is too long.' }, { status: 413 })
  }
  if (rateLimited(request, 'form', 10, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again in a few minutes or contact us on WhatsApp.' },
      { status: 429 }
    )
  }
  return null
}
