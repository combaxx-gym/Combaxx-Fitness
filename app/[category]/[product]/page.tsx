import { permanentRedirect } from 'next/navigation'
import { productPath } from '@/lib/productUrl'

/**
 * Legacy URL: /:category/:product
 * Permanent redirect to canonical /product/:slug for SEO.
 */
export default async function LegacyProductRedirect(props: {
  params: Promise<{ category: string; product: string }>
}) {
  const { product } = await props.params
  permanentRedirect(productPath(product))
}
