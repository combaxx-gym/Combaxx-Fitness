import type { Metadata } from 'next'
import { urlFor } from '@/sanity/lib/image'
import { getSiteUrl } from '@/lib/pageSeo'

export type SeoFields = {
  metaTitle?: string
  metaDescription?: string
  ogTitle?: string
  ogDescription?: string
  ogImage?: unknown
  keywords?: string[]
  canonicalPath?: string
  noIndex?: boolean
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

  const ogSource = seo?.ogImage || fallbackImage
  const ogImageUrl = ogSource
    ? urlFor(ogSource).width(1200).height(630).quality(85).url()
    : undefined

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
      ...(canonical ? { url: canonical } : {}),
      ...(ogImageUrl
        ? { images: [{ url: ogImageUrl, width: 1200, height: 630 }] }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: ogDescription,
      ...(ogImageUrl ? { images: [ogImageUrl] } : {}),
    },
  }
}
