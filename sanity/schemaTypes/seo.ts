import { defineField, defineType } from 'sanity'
import { imageWithAlt } from './altImage'

/** Reusable SEO object — add to product, category, blog, story */
export const seo = defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  fields: [
    defineField({
      name: 'metaTitle',
      title: 'Meta Title',
      type: 'string',
      description: 'Browser tab / Google title. Best ~50–60 characters. Leave empty to use page name.',
      validation: (Rule) => Rule.max(70).warning('Keep under ~70 characters'),
    }),
    defineField({
      name: 'metaDescription',
      title: 'Meta Description',
      type: 'text',
      rows: 3,
      description: 'Google search snippet. Best ~150–160 characters.',
      validation: (Rule) => Rule.max(170).warning('Keep under ~170 characters'),
    }),
    defineField({
      name: 'ogTitle',
      title: 'Social Share Title (optional)',
      type: 'string',
      description: 'Override title for Facebook / LinkedIn / WhatsApp. Defaults to Meta Title.',
    }),
    defineField({
      name: 'ogDescription',
      title: 'Social Share Description (optional)',
      type: 'text',
      rows: 2,
      description: 'Override description for social shares. Defaults to Meta Description.',
    }),
    imageWithAlt({
      name: 'ogImage',
      title: 'Social Share Image (optional)',
      description: 'Recommended 1200×630. Defaults to main/cover image if empty. Add Alt Text for accessibility.',
    }),
    defineField({
      name: 'keywords',
      title: 'Focus Keywords (optional)',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
      description: 'e.g. commercial gym equipment, forearm machine Pakistan',
    }),
    defineField({
      name: 'canonicalPath',
      title: 'Canonical Path (optional)',
      type: 'string',
      description: 'Only if needed, e.g. /functional-training/my-product. Leave empty for auto URL.',
    }),
    defineField({
      name: 'noIndex',
      title: 'No Index (hide from Google)',
      type: 'boolean',
      initialValue: false,
      description: 'Turn on only if this page should NOT appear in search results.',
    }),
    defineField({
      name: 'schemaMarkup',
      title: 'Schema Markup (JSON-LD)',
      type: 'text',
      rows: 14,
      description:
        'Paste Schema.org JSON-LD here (Product / Article / FAQ / BreadcrumbList, etc.). Injected as <script type="application/ld+json"> on this page. Paste raw JSON only — no <script> tags.',
      validation: (Rule) =>
        Rule.custom((value) => {
          if (!value || !String(value).trim()) return true
          try {
            const parsed = JSON.parse(String(value))
            if (typeof parsed !== 'object' || parsed === null) {
              return 'Schema must be a JSON object or array'
            }
            return true
          } catch {
            return 'Invalid JSON — fix syntax (commas, quotes, brackets)'
          }
        }),
    }),
  ],
})

export const seoField = defineField({
  name: 'seo',
  title: 'SEO',
  type: 'seo',
  description: 'Search engine & social sharing settings for this page',
  options: {
    collapsible: true,
    collapsed: false,
  },
})
