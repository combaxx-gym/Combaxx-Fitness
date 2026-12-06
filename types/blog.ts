import type { PortableTextBlock } from 'next-sanity'

export type SanityImage = {
  _type?: 'image'
  asset?: {
    _ref: string
    _type: 'reference'
  }
  alt?: string
  [key: string]: unknown
}

export interface BlogPostArchive {
  _id: string
  title: string
  slug: { current: string }
  category: string
  tags?: string[]
  author?: string
  authorRole?: string
  date?: string
  readingTime?: number
  excerpt?: string
  featured?: boolean
  coverImage: SanityImage
}

export type SeoFields = {
  metaTitle?: string
  metaDescription?: string
  ogTitle?: string
  ogDescription?: string
  ogImage?: SanityImage
  keywords?: string[]
  canonicalPath?: string
  noIndex?: boolean
  schemaMarkup?: string
}

export interface BlogPostDetail extends BlogPostArchive {
  authorPhoto?: SanityImage
  content?: PortableTextBlock[]
  seo?: SeoFields
  seoTitle?: string
  seoDescription?: string
}
