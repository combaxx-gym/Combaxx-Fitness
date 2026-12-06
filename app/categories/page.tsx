import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { client } from '@/sanity/lib/client'
import { imageAlt, urlFor } from '@/sanity/lib/image'
import type { SanityImageSource } from '@sanity/image-url'
import CTA from '@/components/CTA'
import { pageMetadata } from '@/lib/pageSeo'
import styles from '@/styles/pages/categories.module.css'

export const metadata: Metadata = pageMetadata({
  title: 'Categories',
  description:
    'Browse all Combaxx commercial gym equipment categories — strength, cardio, benches, storage and more.',
  path: '/categories',
})

export const dynamic = 'force-dynamic'

type CategoryCard = {
  _id: string
  name: string
  slug: string
  tagline: string | null
  imageUrl: string | null
  imageAltText: string
  productCount: number
}

const isSeriesCategory = (name: string) => /series/i.test(name)

async function getCategories(): Promise<CategoryCard[]> {
  try {
    const rows = await client.fetch<
      Array<{
        _id: string
        name?: string
        slug?: { current?: string }
        tagline?: string | null
        image?: SanityImageSource | null
        productCount?: number
      }>
    >(
      `*[_type == "category" && defined(slug.current) && defined(name)] | order(name asc) {
        _id,
        name,
        slug,
        tagline,
        image,
        "productCount": count(*[_type in ["product", "products"] && (
          references(^._id) || _id in coalesce(^.products[]._ref, [])
        )])
      }`
    )

    return (rows || [])
      .filter(c => {
        if (!c.name || !c.slug?.current) return false
        if (isSeriesCategory(c.name)) return false
        const slug = c.slug.current.toLowerCase()
        const name = c.name.toLowerCase().trim()
        if (slug === 'top-selling-products' || name === 'top selling products') return false
        return true
      })
      .map(c => {
        let imageUrl: string | null = null
        try {
          if (c.image) imageUrl = urlFor(c.image).url()
        } catch {
          imageUrl = null
        }
        return {
          _id: c._id,
          name: c.name!,
          slug: c.slug!.current!,
          tagline: c.tagline?.trim() || null,
          imageUrl,
          imageAltText: imageAlt(c.image, c.name!),
          productCount: Math.max(0, c.productCount || 0),
        }
      })
  } catch (err) {
    console.error('[categories] fetch failed:', err)
    return []
  }
}

export default async function CategoriesPage() {
  const categories = await getCategories()

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.container}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/" className={styles.breadLink}>Home</Link>
            <span className={styles.breadSep}>/</span>
            <span>Categories</span>
          </nav>
          <span className={styles.badge}>Product Categories</span>
          <h1 className={styles.title}>Browse by Category</h1>
          <p className={styles.desc}>
            Explore Combaxx commercial equipment by category — find the right
            machines for your facility floor.
          </p>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>All Categories</h2>
            <p className={styles.count}>
              {categories.length} categor{categories.length === 1 ? 'y' : 'ies'}
            </p>
          </div>

          {categories.length === 0 ? (
            <p className={styles.empty}>No categories found.</p>
          ) : (
            <div className={styles.grid}>
              {categories.map((cat, index) => (
                <Link
                  key={cat._id}
                  href={`/${cat.slug}`}
                  className={styles.card}
                >
                  <span className={styles.cardAccent} aria-hidden />
                  <div className={styles.cardMedia}>
                    {cat.imageUrl ? (
                      <Image
                        src={cat.imageUrl}
                        alt={cat.imageAltText}
                        fill
                        className={styles.cardImg}
                        sizes="(max-width: 639px) 100vw, (max-width: 1100px) 50vw, 33vw"
                        unoptimized
                      />
                    ) : (
                      <div className={styles.cardFallback} aria-hidden />
                    )}
                    <div className={styles.cardShade} aria-hidden />
                  </div>
                  <div className={styles.cardBody}>
                    <div className={styles.cardMeta}>
                      <span className={styles.cardIndex}>
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {cat.productCount > 0 && (
                        <span className={styles.cardCount}>
                          {cat.productCount} product{cat.productCount === 1 ? '' : 's'}
                        </span>
                      )}
                    </div>
                    <h3 className={styles.cardName}>{cat.name}</h3>
                    {cat.tagline && (
                      <p className={styles.cardTagline}>{cat.tagline}</p>
                    )}
                    <span className={styles.cardCta}>
                      Explore
                      <span className={styles.cardArrow} aria-hidden>→</span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <CTA
        title="Need Help Choosing Equipment?"
        description="Tell us about your facility and our team will recommend the right Combaxx categories and products."
        primaryButtonText="Contact Us"
        primaryButtonLink="/contact"
        secondaryButtonText="Shop All"
        secondaryButtonLink="/shop"
      />
    </div>
  )
}
