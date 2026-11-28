import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://combaxxfitness.com'

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/pricing-dashboard',
          '/studio',
          '/api/',
          '/sign-in',
          '/sign-up',
          '/profile',
          '/*?*__clerk_handshake=',
          '/*?*__clerk_db_jwt=',
        ],
      },
    ],
    sitemap: `${siteUrl.replace(/\/$/, '')}/sitemap.xml`,
  }
}
