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
  title: 'Series',
  description:
    'Browse all Combaxx equipment series — Anchor, Axis, Functional, Ironcore, Precision, Pulse, Strata, Titan and more.',
  path: '/series',
})

export const dynamic = 'force-dynamic'

type SeriesCard = {
  _id: string
  name: string
  slug: string
  tagline: string | null
  imageUrl: string | null
  imageAltText: string
  productCount: number
}

const isSeriesCategory = (name: string) => /series/i.test(name)

async function getSeries(): Promise<SeriesCard[]> {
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
      .filter(c => c.name && c.slug?.current && isSeriesCategory(c.name))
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
    console.error('[series] fetch failed:', err)
    return []
  }
}

export default async function SeriesPage() {
  const series = await getSeries()

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.container}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/" className={styles.breadLink}>Home</Link>
            <span className={styles.breadSep}>/</span>
            <span>Series</span>
          </nav>
          <span className={styles.badge}>Equipment Series</span>
          <h1 className={styles.title}>Browse by Series</h1>
          <p className={styles.desc}>
            Explore Combaxx commercial equipment lines by series — each built
            for a distinct training focus and facility layout.
          </p>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>All Series</h2>
            <p className={styles.count}>{series.length} series</p>
          </div>

          {series.length === 0 ? (
            <p className={styles.empty}>No series found.</p>
          ) : (
            <div className={styles.grid}>
              {series.map((item, index) => (
                <Link
                  key={item._id}
                  href={`/${item.slug}`}
                  className={styles.card}
                >
                  <span className={styles.cardAccent} aria-hidden />
                  <div className={styles.cardMedia}>
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.imageAltText}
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
                      {item.productCount > 0 && (
                        <span className={styles.cardCount}>
                          {item.productCount} product{item.productCount === 1 ? '' : 's'}
                        </span>
                      )}
                    </div>
                    <h3 className={styles.cardName}>{item.name}</h3>
                    {item.tagline && (
                      <p className={styles.cardTagline}>{item.tagline}</p>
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
        title="Looking for a Specific Series?"
        description="Tell us about your facility goals and we’ll recommend the Combaxx series that fits your floor plan and training focus."
        primaryButtonText="Contact Us"
        primaryButtonLink="/contact"
        secondaryButtonText="View Categories"
        secondaryButtonLink="/categories"
      />
    </div>
  )
}
