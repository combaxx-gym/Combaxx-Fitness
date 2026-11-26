import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://combaxxfitness.com').replace(/\/$/, '')

  const routes = [
    '',
    '/about',
    '/shop',
    '/categories',
    '/series',
    '/material-engineering',
    '/stories',
    '/contact',
    '/blog',
    '/safe-use',
    '/privacy-policy',
    '/terms-and-conditions',
    '/cookie-policy',
  ]

  return routes.map(path => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: path === '' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : 0.7,
  }))
}
