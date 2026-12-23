import type { NextConfig } from "next";

/**
 * Sitewide CSP — allows Next.js, GTM, Clarity, Clerk, Sanity, Unsplash, model-viewer.
 * Applied once via headers; covers every URL the SEO tool listed.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "form-action 'self' https://*.clerk.accounts.dev https://*.clerk.com",
  "upgrade-insecure-requests",
  // Next.js + GTM/Clarity inline bootstraps need unsafe-inline/unsafe-eval
  [
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "https://www.googletagmanager.com",
    "https://www.google-analytics.com",
    "https://www.clarity.ms",
    "https://scripts.clarity.ms",
    "https://www.gstatic.com", // 3D model decoder
    "https://*.clerk.accounts.dev",
    "https://*.clerk.com",
    "https://clerk.com",
    "https://challenges.cloudflare.com",
    "https://cdn.jsdelivr.net",
    "https://vercel.live",
  ].join(" "),
  "style-src 'self' 'unsafe-inline'",
  [
    "img-src 'self' data: blob:",
    "https://cdn.sanity.io",
    "https://images.unsplash.com",
    "https://www.googletagmanager.com",
    "https://www.google-analytics.com",
    "https://www.clarity.ms",
    "https://*.google-analytics.com",
    "https://*.clarity.ms",
    "https://c.bing.com", // Clarity
    "https://img.clerk.com",
    "https://*.clerk.com",
    "https://*.clerk.accounts.dev",
  ].join(" "),
  "font-src 'self' data:",
  [
    "connect-src 'self' blob: data:",
    "https://ipapi.co", // country popup fallback
    "https://www.gstatic.com",
    "https://*.sanity.io",
    "https://cdn.sanity.io",
    "https://www.googletagmanager.com",
    "https://*.google-analytics.com",
    "https://*.analytics.google.com",
    "https://c.bing.com",
    "https://*.clarity.ms",
    "https://www.clarity.ms",
    "https://*.clerk.accounts.dev",
    "https://*.clerk.com",
    "https://clerk-telemetry.com",
    "https://vercel.live",
    "wss://*.clerk.accounts.dev",
    "wss://*.clerk.com",
  ].join(" "),
  [
    "frame-src 'self'",
    "https://www.google.com", // contact page map
    "https://www.googletagmanager.com",
    "https://*.clerk.accounts.dev",
    "https://*.clerk.com",
    "https://challenges.cloudflare.com",
    "https://vercel.live",
  ].join(" "),
  "media-src 'self' blob: https://cdn.sanity.io",
  "worker-src 'self' blob:",
  "child-src 'self' blob:",
].join("; ");

const securityHeaders = [
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        // Sanity Studio loads its own scripts and sockets, so it gets no CSP
        source: "/((?!studio).*)",
        headers: [{ key: "Content-Security-Policy", value: contentSecurityPolicy }],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/products",
        destination: "/shop",
        permanent: true,
      },
      {
        source: "/materials-information",
        destination: "/material-engineering",
        permanent: true,
      },
      {
        source: "/zubair",
        destination: "/pricing-dashboard",
        permanent: true,
      },
      {
        source: "/zubair/:path*",
        destination: "/pricing-dashboard/:path*",
        permanent: true,
      },
      {
        source: "/Zubair",
        destination: "/pricing-dashboard",
        permanent: true,
      },
      {
        source: "/Zubair/:path*",
        destination: "/pricing-dashboard/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
