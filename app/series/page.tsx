import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { client } from '@/sanity/lib/client'
import { urlFor } from '@/sanity/lib/image'
import type { SanityImageSource } from '@sanity/image-url'
import CTA from '@/components/CTA'
import styles from '@/styles/pages/categories.module.css'

export const metadata: Metadata = {
  title: 'Series | Combaxx Fitness',
  description:
    'Browse all Combaxx equipment series — Anchor, Axis, Functional, Ironcore, Precision, Pulse, Strata, Titan and more.',
}

export const dynamic = 'force-dynamic'

type SeriesCard = {
  _id: string
  name: string
  slug: string
  imageUrl: string | null
}

const isSeriesCategory = (name: string) => /series/i.test(name)

async function getSeries(): Promise<SeriesCard[]> {
  try {
    const rows = await client.fetch<
      Array<{
        _id: string
        name?: string
        slug?: { current?: string }
        image?: SanityImageSource | null
      }>
    >(
      `*[_type == "category" && defined(slug.current) && defined(name)] | order(name asc) {
        _id,
        name,
        slug,
        image
      }`
    )

    return (rows || [])
      .filter(c => c.name && c.slug?.current && isSeriesCategory(c.name))
      .map(c => {
        let imageUrl: string | null = null
        try {
          if (c.image) imageUrl = urlFor(c.image).width(900).height(700).url()
        } catch {
          imageUrl = null
        }
        return {
          _id: c._id,
          name: c.name!,
          slug: c.slug!.current!,
          imageUrl,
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
            <p className={styles.count}>
              {series.length} series
            </p>
          </div>

          {series.length === 0 ? (
            <p className={styles.empty}>No series found.</p>
          ) : (
            <div className={styles.grid}>
              {series.map(item => (
                <Link
                  key={item._id}
                  href={`/${item.slug}`}
                  className={styles.card}
                >
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      className={styles.cardImg}
                      sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                      unoptimized
                    />
                  ) : (
                    <div className={styles.cardFallback} aria-hidden />
                  )}
                  <div className={styles.cardOverlay}>
                    <h3 className={styles.cardName}>{item.name}</h3>
                    <span className={styles.cardArrow} aria-hidden>→</span>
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
