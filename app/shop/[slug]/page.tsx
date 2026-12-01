import { permanentRedirect } from 'next/navigation'
import { productPath } from '@/lib/productUrl'

/**
 * Legacy /shop/:slug → canonical /product/:slug
 */
export default async function ShopProductAliasPage(props: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await props.params
  permanentRedirect(productPath(slug))
}
