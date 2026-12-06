import type { Metadata } from 'next'

const FALLBACK_SITE = 'https://combaxxfitness.com'
export const DEFAULT_OG_IMAGE_PATH = '/images/hero-section-slide-1.webp'

export function getSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '')
  if (!raw || raw.includes('localhost') || raw.startsWith('http://')) {
    return FALLBACK_SITE
  }
  // Always prefer apex host (no www) for canonicals / OG
  try {
    const u = new URL(raw)
    if (u.hostname.startsWith('www.')) {
      u.hostname = u.hostname.slice(4)
    }
    return u.origin
  } catch {
    return FALLBACK_SITE
  }
}

export function getDefaultOgImageUrl(): string {
  return `${getSiteUrl()}${DEFAULT_OG_IMAGE_PATH}`
}

type PageSeoInput = {
  title: string
  description: string
  path: string
  image?: string
  type?: 'website' | 'article'
}

/** Title + description + Open Graph + Twitter for static marketing pages */
export function pageMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE_PATH,
  type = 'website',
}: PageSeoInput): Metadata {
  const site = getSiteUrl()
  const url = path === '/' ? site : `${site}${path.startsWith('/') ? path : `/${path}`}`
  const imageUrl = image.startsWith('http') ? image : `${site}${image.startsWith('/') ? image : `/${image}`}`

  return {
    // absolute avoids layout title template doubling brand name
    title: { absolute: title },
    description,
    // Absolute self-referencing canonical (matches current page URL)
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: 'Combaxx Fitness',
      type,
      locale: 'en_US',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
  }
}
