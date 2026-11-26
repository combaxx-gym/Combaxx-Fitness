import { clerkMiddleware } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"
import type { NextFetchEvent, NextRequest } from "next/server"

const clerkHandler = clerkMiddleware()

/** Truncated / junk handshake tokens crash Clerk and look like “pages” to SEO crawlers. */
function isBrokenClerkHandshake(token: string | null): boolean {
  if (!token) return false
  // Valid JWT has 3 base64 segments
  if (token.split(".").length < 3) return true
  // Absurdly short payloads are never real handshakes
  if (token.length < 40) return true
  return false
}

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  const handshake = req.nextUrl.searchParams.get("__clerk_handshake")

  if (isBrokenClerkHandshake(handshake)) {
    const url = req.nextUrl.clone()
    url.searchParams.delete("__clerk_handshake")
    url.searchParams.delete("__clerk_help")
    url.searchParams.delete("__clerk_db_jwt")
    return NextResponse.redirect(url, 302)
  }

  return clerkHandler(req, event)
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
}
