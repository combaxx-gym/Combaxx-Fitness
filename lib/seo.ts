import type { Metadata } from 'next'
import { urlFor } from '@/sanity/lib/image'
import { getDefaultOgImageUrl, getSiteUrl } from '@/lib/pageSeo'

export type SeoFields = {
  metaTitle?: string
  metaDescription?: string
  ogTitle?: string
  ogDescription?: string
  ogImage?: unknown
  keywords?: string[]
  canonicalPath?: string
  noIndex?: boolean
  /** Raw JSON-LD pasted in Sanity Studio */
  schemaMarkup?: string
}

type BuildSeoArgs = {
  seo?: SeoFields | null
  /** Legacy flat fields (blog/story) */
  legacyTitle?: string | null
  legacyDescription?: string | null
  fallbackTitle: string
  fallbackDescription: string
  fallbackImage?: unknown
  defaultCanonical?: string
}

function toAbsoluteCanonical(pathOrUrl?: string): string | undefined {
  if (!pathOrUrl?.trim()) return undefined
  const value = pathOrUrl.trim()
  if (value.startsWith('http://') || value.startsWith('https://')) return value
  const site = getSiteUrl()
  return `${site}${value.startsWith('/') ? value : `/${value}`}`
}

function resolveOgImageUrl(ogSource?: unknown): string {
  if (ogSource) {
    try {
      const url = urlFor(ogSource).width(1200).height(630).quality(85).url()
      if (url) return url
    } catch {
      // fall through to default
    }
  }
  return getDefaultOgImageUrl()
}

export function buildPageMetadata({
  seo,
  legacyTitle,
  legacyDescription,
  fallbackTitle,
  fallbackDescription,
  fallbackImage,
  defaultCanonical,
}: BuildSeoArgs): Metadata {
  const title = seo?.metaTitle || legacyTitle || fallbackTitle
  const description =
    seo?.metaDescription || legacyDescription || fallbackDescription

  const ogTitle = seo?.ogTitle || title
  const ogDescription = seo?.ogDescription || description
  const ogImageUrl = resolveOgImageUrl(seo?.ogImage || fallbackImage)
  const canonical = toAbsoluteCanonical(
    seo?.canonicalPath?.trim() || defaultCanonical || undefined,
  )

  const keywords =
    seo?.keywords?.filter((k): k is string => Boolean(k?.trim())) || undefined

  return {
    title,
    description,
    ...(keywords?.length ? { keywords } : {}),
    ...(seo?.noIndex
      ? { robots: { index: false, follow: false } }
      : {}),
    ...(canonical ? { alternates: { canonical } } : {}),
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonical || getSiteUrl(),
      siteName: 'Combaxx Fitness',
      type: 'website',
      locale: 'en_US',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: ogTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: ogDescription,
      images: [ogImageUrl],
    },
  }
}
