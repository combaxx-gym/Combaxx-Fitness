import { clerkMiddleware } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"
import type { NextFetchEvent, NextRequest } from "next/server"

const clerkHandler = clerkMiddleware()

/** Search crawlers must never enter Clerk handshake (causes fake ?__clerk_handshake= URLs + 307s). */
function isSearchCrawler(ua: string | null): boolean {
  if (!ua) return false
  return /googlebot|google-inspectiontool|bingbot|slurp|duckduckbot|baiduspider|yandexbot|applebot|facebookexternalhit|twitterbot|linkedinbot|semrushbot|ahrefsbot|dotbot|rogerbot|mj12bot|petalbot|bytespider/i.test(
    ua
  )
}

function stripClerkParams(url: URL) {
  url.searchParams.delete("__clerk_handshake")
  url.searchParams.delete("__clerk_help")
  url.searchParams.delete("__clerk_db_jwt")
  return url
}

/** Truncated / junk handshake tokens crash Clerk and look like “pages” to SEO tools. */
function isBrokenClerkHandshake(token: string | null): boolean {
  if (!token) return false
  if (token.split(".").length < 3) return true
  if (token.length < 40) return true
  return false
}

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  const ua = req.headers.get("user-agent")
  const handshake = req.nextUrl.searchParams.get("__clerk_handshake")

  // Crawlers: never run Clerk auth/handshake — always serve the clean page as 200
  if (isSearchCrawler(ua)) {
    if (handshake) {
      const clean = stripClerkParams(req.nextUrl.clone())
      const res = NextResponse.redirect(clean, 302)
      res.headers.set("X-Robots-Tag", "noindex, follow")
      return res
    }
    return NextResponse.next()
  }

  // Broken handshake tokens → clean URL (no 500 / no fake “page”)
  if (isBrokenClerkHandshake(handshake)) {
    const clean = stripClerkParams(req.nextUrl.clone())
    const res = NextResponse.redirect(clean, 302)
    res.headers.set("X-Robots-Tag", "noindex, follow")
    return res
  }

  return clerkHandler(req, event)
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
}
