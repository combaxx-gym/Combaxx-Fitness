import { redirect } from 'next/navigation'
import { client } from '@/sanity/lib/client'

export const dynamic = 'force-dynamic'

/**
 * /shop/:product is not a real route — Next was matching it as /[category]/[product]
 * with category="shop". Send crawlers/users to the canonical category/product URL.
 */
export default async function ShopProductAliasPage(props: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await props.params

  const product = await client.fetch<{
    slug?: { current?: string }
    category?: { slug?: { current?: string } }
    categories?: Array<{ slug?: { current?: string } }>
  } | null>(
    `*[
      _type in ["product", "products"] &&
      (slug.current == $slug || lower(slug.current) == lower($slug))
    ][0]{
      slug,
      category->{slug},
      categories[]->{slug}
    }`,
    { slug }
  )

  const productSlug = product?.slug?.current
  const catSlug =
    product?.category?.slug?.current ||
    product?.categories?.[0]?.slug?.current

  if (productSlug && catSlug && catSlug !== 'shop') {
    redirect(`/${catSlug}/${productSlug}`)
  }

  redirect('/shop')
}
