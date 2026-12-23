import { client } from '@/sanity/lib/client'
import { writeClient } from '@/sanity/lib/writeClient'
import { imageAlt, urlFor } from '@/sanity/lib/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import type { SanityImageSource } from '@sanity/image-url'

import ProductImageGallery from '@/components/ProductImageGallery'
import ProductHeroInfo from '@/components/ProductHeroInfo'
import StickyActionBar from '@/components/StickyActionBar'
import ProductHighlights from '@/components/ProductHighlights'
import TrustBadges from '@/components/TrustBadges'
import InstallationWarranty from '@/components/InstallationWarranty'
import ProductAddons from '@/components/ProductAddons'
import ProductFaqs from '@/components/ProductFaqs'
import ProductDownloads from '@/components/ProductDownloads'
import InquiryForm from '@/components/InquiryForm'
import RelatedProductsSlider from '@/components/RelatedProductsSlider'
import CTA from '@/components/CTA'
import ProductReviews from '@/components/ProductReviews'
import {
  resolveTrustBadges,
  resolveInfoCards,
  type TrustBadgeItem,
  type InfoCardItem,
} from '@/lib/productPageDefaults'
import { buildPageMetadata, type SeoFields } from '@/lib/seo'
import { productPath } from '@/lib/productUrl'
import JsonLd from '@/components/JsonLd'

import styles from '@/styles/pages/product.module.css'

/** Sanity CMS edits should appear on production without a full redeploy */
export const revalidate = 60

/* ─────────────────────────────────────────
   Types
───────────────────────────────────────── */

interface SpecItem { key: string; value: string }
interface SpecCategory { category: string; items: SpecItem[] }
interface SpecRow { dimension?: string; inches?: string; centimetres?: string }

interface Review {
  _id: string
  name: string
  rating: number
  reviewText: string
  approved: boolean
  submittedAt: string
}

interface Product {
  _id: string
  name: string
  slug: { current: string }
  sku?: string
  image: SanityImageSource
  description?: string
  gallery?: SanityImageSource[]
  model3D?: { asset?: { url?: string } }
  featuresImage?: SanityImageSource
  bestFor?: string[]
  features?: string[]
  specRows?: SpecRow[]
  specifications?: SpecCategory[]
  specs?: SpecItem[]
  addons?: Array<{ name: string; description?: string; image?: SanityImageSource }>
  downloads?: Array<{ name: string; file?: { asset?: { url?: string } }; fileType?: string }>
  installation?: string
  warranty?: string
  hideTrustBadges?: boolean
  trustBadges?: Array<{ label?: string; sublabel?: string; icon?: string }>
  hideInfoCards?: boolean
  infoCards?: Array<{ title?: string; icon?: string; items?: string[] }>
  category?: { name?: string; slug?: { current?: string } }
  categories?: Array<{ name?: string; slug?: { current?: string } }>
  specsPdf?: { asset?: { url?: string } }
  faqs?: Array<{ question: string; answer: string }>
  additionalSections?: Array<{ title: string; content: string }>
  seo?: SeoFields
}

interface RelatedProduct {
  _id: string
  name: string
  slug: { current: string }
  image?: SanityImageSource
  category?: { slug?: { current?: string } }
  categories?: Array<{ slug?: { current?: string } }>
}

/* ─────────────────────────────────────────
   Data fetching
───────────────────────────────────────── */

const PRODUCT_FIELDS = `
  _id,
  "name": coalesce(name, title),
  slug,
  sku,
  image,
  description,
  gallery[]{..., asset->},
  model3D{asset->{url}},
  featuresImage{..., asset->},
  bestFor[],
  features[],
  specRows[]{dimension, inches, centimetres},
  specifications[]{category, items[]{key, value}},
  specs[]{key, value},
  addons[]{name, description, image{..., asset->}},
  downloads[]{name, file{asset->{url}}, fileType},
  installation,
  warranty,
  hideTrustBadges,
  trustBadges[]{label, sublabel, icon},
  hideInfoCards,
  infoCards[]{title, icon, items[]},
  category->{name, slug},
  categories[]->{name, slug},
  specsPdf{asset->{url}},
  faqs[]{question, answer},
  additionalSections[]{title, content},
  seo{
    metaTitle, metaDescription, ogTitle, ogDescription,
    ogImage, keywords, canonicalPath, noIndex, schemaMarkup
  }
`

type ProductDefaultsDoc = {
  trustBadges?: Array<{ label?: string; sublabel?: string; icon?: string }>
  infoCards?: Array<{ title?: string; icon?: string; items?: string[] }>
}

async function getProductDefaults(): Promise<ProductDefaultsDoc | null> {
  try {
    return await client.fetch(
      `*[_type == "productDefaults"] | order(_updatedAt desc)[0]{
        trustBadges[]{label, sublabel, icon},
        infoCards[]{title, icon, items[]}
      }`
    )
  } catch {
    return null
  }
}

async function getProduct(ref: string): Promise<Product | null> {
  const types = ['product', 'products']

  type Minimal = { _id: string; slug?: { current?: string }; name?: string; title?: string }
  const minimal: Minimal[] = await client.fetch(`*[_type in $types]{ _id, slug, name, title }`, { types })

  const normalize = (s?: string) =>
    (s || '').toLowerCase().trim()
      .replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-')
      .replace(/-+/g, '-').replace(/(^-|-$)/g, '')

  const target = normalize(ref)
  const hit = minimal.find(m => {
    return normalize(m.slug?.current) === target ||
      normalize(m.name) === target ||
      normalize(m.title) === target
  })

  if (hit) {
    return await client.fetch(`*[_id == $id][0]{ ${PRODUCT_FIELDS} }`, { id: hit._id })
  }

  const refLower = ref.toLowerCase()
  return await client.fetch(
    `*[_type in $types && (
      slug.current == $ref ||
      lower(slug.current) == $refLower ||
      lower(name) == $refLower ||
      lower(title) == $refLower ||
      _id == $ref
    )][0]{ ${PRODUCT_FIELDS} }`,
    { ref, refLower, types }
  )
}

async function getRelatedProducts(currentId: string, categorySlug?: string): Promise<RelatedProduct[]> {
  const params: Record<string, string> = { currentId }
  let filter = `_type == "product" && _id != $currentId`
  if (categorySlug) {
    filter += ` && (category->slug.current == $categorySlug || categories[]->slug.current match $categorySlug)`
    params.categorySlug = categorySlug
  }
  return await client.fetch(
    `*[${filter}] | order(_createdAt desc) [0...8]{
      _id, "name": coalesce(name, title), slug, image,
      category->{slug}, categories[]->{slug}
    }`,
    params
  )
}

async function getApprovedReviews(productId: string): Promise<Review[]> {
  // Reviews hold emails, so they are private: read with the server token, never select email here
  return await writeClient.fetch(
    `*[_type == "review" && product._ref == $productId && approved == true && !(_id in path("drafts.**")) && !(_id in path("versions.**"))] | order(submittedAt desc){
      _id, name, rating, reviewText, approved, submittedAt
    }`,
    { productId },
    { perspective: 'raw' }
  )
}

/* ─────────────────────────────────────────
   Metadata
───────────────────────────────────────── */

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  try {
    const slugs: { slug?: string }[] = await client.fetch(
      `*[_type in ["product", "products"] && defined(slug.current)]{ "slug": slug.current }`
    )
    return (slugs || [])
      .filter(s => typeof s?.slug === 'string' && s.slug.length > 0)
      .map(s => ({ slug: s.slug as string }))
  } catch {
    return []
  }
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params
  const product = await getProduct(slug)
  if (!product) return { title: 'Product Not Found' }

  return buildPageMetadata({
    seo: product.seo,
    fallbackTitle: `${product.name} | Commercial Gym Equipment`,
    fallbackDescription:
      product.description?.slice(0, 160) ??
      `Premium commercial ${product.name} for gyms and fitness facilities.`,
    fallbackImage: product.image,
    defaultCanonical: productPath(product.slug.current),
  })
}

/* ─────────────────────────────────────────
   Page Component
───────────────────────────────────────── */

export default async function ProductPage(
  props: { params: Promise<{ slug: string }> }
) {
  const { slug } = await props.params
  const [product, defaults] = await Promise.all([
    getProduct(slug),
    getProductDefaults(),
  ])
  if (!product) notFound()

  const toTrustBadges = (
    list?: Array<{ label?: string; sublabel?: string; icon?: string }> | null
  ): TrustBadgeItem[] =>
    (list || [])
      .filter(b => Boolean(b?.label))
      .map(b => ({
        label: b.label as string,
        sublabel: b.sublabel ?? null,
        icon: b.icon ?? null,
      }))

  const toInfoCards = (
    list?: Array<{ title?: string; icon?: string; items?: string[] }> | null
  ): InfoCardItem[] =>
    (list || [])
      .filter(c => Boolean(c?.title))
      .map(c => ({
        title: c.title as string,
        icon: c.icon ?? null,
        items: (c.items || []).filter((item): item is string => Boolean(item)),
      }))

  const trustBadges = resolveTrustBadges({
    hide: product.hideTrustBadges,
    productBadges: toTrustBadges(product.trustBadges),
    globalBadges: toTrustBadges(defaults?.trustBadges),
  })

  const infoCards = resolveInfoCards({
    hide: product.hideInfoCards,
    productCards: toInfoCards(product.infoCards),
    globalCards: toInfoCards(defaults?.infoCards),
    installationText: product.installation,
    warrantyText: product.warranty,
  })

  const primaryCatSlug =
    product.category?.slug?.current ||
    product.categories?.[0]?.slug?.current

  const categoryName =
    product.category?.name ||
    product.categories?.[0]?.name
  const relatedProducts = await getRelatedProducts(product._id, primaryCatSlug || undefined)
  const reviews = await getApprovedReviews(product._id)

  const model3DUrl = product.model3D?.asset?.url
  const specsPdfUrl = product.specsPdf?.asset?.url

  const hasSpecs =
    (Array.isArray(product.specRows) && product.specRows.some(r => Boolean(r?.dimension || r?.inches || r?.centimetres))) ||
    (Array.isArray(product.specifications) && product.specifications.length > 0) ||
    (Array.isArray(product.specs) && product.specs.length > 0)
  const hasBestFor = Array.isArray(product.bestFor) && product.bestFor.some(s => Boolean(s?.trim()))
  const hasKeyFeatures = Array.isArray(product.features) && product.features.some(s => Boolean(s?.trim()))
  const hasHighlights = hasBestFor || hasKeyFeatures || hasSpecs
  const hasAddons = Array.isArray(product.addons) && product.addons.length > 0
  const hasFaqs = Array.isArray(product.faqs) && product.faqs.length > 0
  const hasDownloads = (Array.isArray(product.downloads) && product.downloads.length > 0) || !!specsPdfUrl
  const hasAdditional = Array.isArray(product.additionalSections) && product.additionalSections.length > 0

  return (
    <>
      <JsonLd schema={product.seo?.schemaMarkup} />

      {/* Sticky Action Bar — client component, observes scroll */}
      {/* <StickyActionBar
        productId={product._id}
        productName={product.name}
        productSku={product.sku}
        productSlug={product.slug.current}
      /> */}

      <main className={styles.page}>
        <div className={styles.container}>

          {/* ── Breadcrumb ── */}
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/" className={styles.breadcrumbLink}>Home</Link>
            <span className={styles.breadcrumbSep}>/</span>
            <Link href="/shop" className={styles.breadcrumbLink}>Products</Link>
            {primaryCatSlug && (
              <>
                <span className={styles.breadcrumbSep}>/</span>
                <Link href={`/${primaryCatSlug}`} className={styles.breadcrumbLink}>
                  {categoryName || 'Category'}
                </Link>
              </>
            )}
            <span className={styles.breadcrumbSep}>/</span>
            <span className={styles.breadcrumbCurrent}>{product.name}</span>
          </nav>

          {/* ── Hero Section ── */}
          <section className={styles.heroGrid} aria-label="Product overview">
            {/* Gallery */}
            <ProductImageGallery
              name={product.name}
              mainImage={product.image}
              gallery={product.gallery || []}
              model3DUrl={model3DUrl}
            />

            {/* Info panel */}
            <ProductHeroInfo
              productId={product._id}
              productName={product.name}
              productSku={product.sku}
              productSlug={product.slug.current}
              productImage={product.image ? urlFor(product.image).width(240).height(240).fit('max').url() : undefined}
              categorySlug={primaryCatSlug || undefined}
              categoryName={categoryName}
              description={product.description}
              specsPdfUrl={specsPdfUrl}
              reviews={reviews}
            />
          </section>

          {/* ── Overview: Best For / Key Features / Specs ── */}
          {hasHighlights && (
            <ProductHighlights
              bestFor={product.bestFor}
              features={product.features}
              specRows={product.specRows}
              specifications={product.specifications}
              flatSpecs={product.specs}
            />
          )}

          {/* ── Visual Key Features Image ── */}
          {product.featuresImage && (
            <section className={styles.visualFeaturesSection}>
              <div className={styles.visualFeaturesImageWrap}>
                <img
                  src={urlFor(product.featuresImage).url()}
                  alt={imageAlt(product.featuresImage, `${product.name} Key Features`)}
                  className={styles.visualFeaturesImage}
                />
              </div>
            </section>
          )}

          {/* ── Trust Badges ── */}
          {trustBadges && <TrustBadges badges={trustBadges} />}

          {/* ── Info Cards (Installation / Warranty / custom) ── */}
          {infoCards && <InstallationWarranty cards={infoCards} />}

          {/* ── Add-ons ── */}
          {hasAddons && <ProductAddons addons={product.addons!} />}

          {/* ── FAQs ── */}
          {hasFaqs && <ProductFaqs faqs={product.faqs!} />}

          {/* ── Downloads ── */}
          {hasDownloads && (
            <ProductDownloads
              downloads={product.downloads}
              specsPdfUrl={specsPdfUrl}
            />
          )}

          {/* ── Additional CMS Sections ── */}
          {hasAdditional && (
            <div className={styles.additionalSections}>
              {product.additionalSections!.map((sec, i) => (
                <div key={i} className={styles.additionalSection}>
                  <h2 className={styles.sectionTitle}>{sec.title}</h2>
                  <p className={styles.sectionContent}>{sec.content}</p>
                </div>
              ))}
            </div>
          )}

          {/* ── Inquiry Form ── */}
          <InquiryForm
            productId={product._id}
            productName={product.name}
            productSku={product.sku}
            productSlug={product.slug.current}
            productImage={product.image}
            gallery={product.gallery || []}
          />

          {/* ── Related Products ── */}
          {relatedProducts.length > 0 && (
            <RelatedProductsSlider
              products={relatedProducts}
              categorySlug={primaryCatSlug || undefined}
            />
          )}

          

          {/* ── Product Reviews ── */}
          <ProductReviews
            productId={product._id}
            productName={product.name}
            initialReviews={reviews}
          />

        </div>
        {/* ── CTA ── */}
          <CTA 
            title={`Interested in ${product.name}?`}
            description={`Get in touch with our B2B team for bulk pricing, custom configurations, and professional installation services for this ${product.name}.`}
            primaryButtonText="Request Quote"
            secondaryButtonText="Contact Us"
          />
      </main>
    </>
  )
}