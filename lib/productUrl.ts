/** Canonical product URL: /product/[slug] */

export function productPath(slug: string | { current?: string } | null | undefined): string {
  const value =
    typeof slug === 'string'
      ? slug
      : slug?.current || ''
  const clean = value.trim().replace(/^\/+|\/+$/g, '')
  if (!clean) return '/shop'
  return `/product/${clean}`
}
