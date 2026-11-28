import { defineField, defineType } from 'sanity'
import { seoField } from './seo'

export const product = defineType({
  name: 'product',
  title: 'Product',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'name', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'sku',
      title: 'SKU / Model Number',
      type: 'string',
      description: 'Unique product identifier, e.g. CE-2024-001',
    }),
    defineField({
      name: 'image',
      title: 'Main Image',
      type: 'image',
      options: { hotspot: true },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'gallery',
      title: 'Gallery Images',
      type: 'array',
      options: { layout: 'grid' },
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            { name: 'alt', title: 'Alt Text', type: 'string' },
          ],
        },
      ],
    }),
    defineField({
      name: 'model3D',
      title: '3D Model (GLB / GLTF)',
      type: 'file',
      options: { accept: '.glb,.gltf' },
      description: 'Upload a GLB or GLTF file to enable interactive 3D view',
    }),
    defineField({
      name: 'price',
      title: 'Price',
      type: 'number',
      description: 'Managed mainly from /pricing-dashboard',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
    }),
    defineField({
      name: 'bestFor',
      title: 'Best For',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'Same style as Key Features — add short lines, e.g. Commercial gyms, CrossFit boxes, Personal training studios',
    }),
    defineField({
      name: 'features',
      title: 'Key Features',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'Bullet-point features shown in the Overview section (max 8)',
    }),
    defineField({
      name: 'productFeatures',
      title: 'Product Features (Legacy)',
      type: 'array',
      hidden: true,
      of: [
        {
          type: 'object',
          fields: [
            { name: 'title', title: 'Feature Title', type: 'string' },
            { name: 'description', title: 'Description', type: 'text' },
            { name: 'icon', title: 'Icon Name', type: 'string' },
          ],
        },
      ],
    }),
    defineField({
      name: 'featuresImage',
      title: 'Key Features Visual Image (PNG)',
      type: 'image',
      options: { hotspot: true },
      description: 'Upload a large PNG image showing product features with callouts (for the second section)',
    }),
    defineField({
      name: 'specRows',
      title: 'Specifications',
      type: 'array',
      description:
        'Table like Dimension | Inches | Centimetres. Example: Length → 62" → 157 cm. Add one row per line (Length, Width, Height…).',
      of: [
        {
          type: 'object',
          name: 'specRow',
          fields: [
            {
              name: 'dimension',
              title: 'Dimension',
              type: 'string',
              description: 'e.g. Length, Width, Height',
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'inches',
              title: 'Inches',
              type: 'string',
              description: 'e.g. 62"',
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'centimetres',
              title: 'Centimetres',
              type: 'string',
              description: 'e.g. 157 cm',
              validation: (Rule) => Rule.required(),
            },
          ],
          preview: {
            select: { title: 'dimension', inches: 'inches', cm: 'centimetres' },
            prepare({ title, inches, cm }) {
              return {
                title: title || 'Spec',
                subtitle: [inches, cm].filter(Boolean).join('  ·  '),
              }
            },
          },
        },
      ],
    }),
    defineField({
      name: 'specifications',
      title: 'Specifications (Legacy Categorized)',
      type: 'array',
      hidden: true,
      of: [
        {
          type: 'object',
          fields: [
            { name: 'category', title: 'Category Name', type: 'string' },
            {
              name: 'items',
              title: 'Spec Items',
              type: 'array',
              of: [
                {
                  type: 'object',
                  fields: [
                    { name: 'key', title: 'Spec Name', type: 'string' },
                    { name: 'value', title: 'Spec Value', type: 'string' },
                  ],
                },
              ],
            },
          ],
        },
      ],
    }),
    defineField({
      name: 'specs',
      title: 'Specifications (Legacy Flat List)',
      type: 'array',
      hidden: true,
      of: [
        {
          type: 'object',
          fields: [
            { name: 'key', title: 'Key', type: 'string' },
            { name: 'value', title: 'Value', type: 'string' },
          ],
        },
      ],
    }),
    defineField({
      name: 'addons',
      title: 'Add-ons / Accessories',
      type: 'array',
      description: 'Complementary products or optional accessories',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'name', title: 'Name', type: 'string', validation: (Rule) => Rule.required() },
            { name: 'description', title: 'Description', type: 'text' },
            { name: 'image', title: 'Image', type: 'image', options: { hotspot: true } },
          ],
          preview: { select: { title: 'name', media: 'image' } },
        },
      ],
    }),
    defineField({
      name: 'downloads',
      title: 'Downloads',
      type: 'array',
      description: 'Brochures, manuals, datasheets, CAD files',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'name', title: 'File Name / Label', type: 'string', validation: (Rule) => Rule.required() },
            { name: 'file', title: 'File', type: 'file' },
            {
              name: 'fileType',
              title: 'File Type',
              type: 'string',
              options: {
                list: ['Brochure', 'Manual', 'Datasheet', 'CAD File', 'Certificate', 'Installation Guide', 'Other'],
              },
            },
          ],
          preview: { select: { title: 'name', subtitle: 'fileType' } },
        },
      ],
    }),
    defineField({
      name: 'installation',
      title: 'Installation Information (Legacy text)',
      type: 'text',
      description: 'Legacy single text block. Prefer Info Cards below or Product Page Defaults.',
      hidden: true,
    }),
    defineField({
      name: 'warranty',
      title: 'Warranty Information (Legacy text)',
      type: 'text',
      description: 'Legacy single text block. Prefer Info Cards below or Product Page Defaults.',
      hidden: true,
    }),
    defineField({
      name: 'hideTrustBadges',
      title: 'Hide default Trust Badges on this product',
      type: 'boolean',
      initialValue: false,
      description:
        'Hides global/default trust badges. Does NOT hide Trust Badges (Override) — those always show when filled.',
    }),
    defineField({
      name: 'trustBadges',
      title: 'Trust Badges (Override)',
      type: 'array',
      description:
        'Leave empty to use Product Page Defaults (all products). Add items here only to customize this product.',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'label', title: 'Title', type: 'string', validation: (Rule) => Rule.required() },
            { name: 'sublabel', title: 'Subtitle', type: 'string' },
            {
              name: 'icon',
              title: 'Icon',
              type: 'string',
              options: {
                list: [
                  'settings', 'star', 'check-circle', 'heart', 'globe', 'tool',
                  'shield', 'wrench', 'zap', 'award', 'truck', 'activity', 'layers',
                ],
              },
            },
          ],
          preview: { select: { title: 'label', subtitle: 'sublabel' } },
        },
      ],
    }),
    defineField({
      name: 'hideInfoCards',
      title: 'Hide default Info Cards on this product',
      type: 'boolean',
      initialValue: false,
      description:
        'Hides global/default Installation & Warranty cards. Does NOT hide Info Cards (Override) below — those always show when filled.',
    }),
    defineField({
      name: 'infoCards',
      title: 'Info Cards (Override)',
      type: 'array',
      description:
        'Leave empty to use Product Page Defaults. Add cards here to customize headings/lists for this product only (e.g. rename Warranty → Key Features).',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'title', title: 'Heading', type: 'string', validation: (Rule) => Rule.required() },
            {
              name: 'icon',
              title: 'Icon',
              type: 'string',
              options: {
                list: [
                  'settings', 'star', 'check-circle', 'heart', 'globe', 'tool',
                  'shield', 'wrench', 'zap', 'award', 'truck', 'activity', 'layers',
                ],
              },
            },
            {
              name: 'items',
              title: 'Bullet List',
              type: 'array',
              of: [{ type: 'string' }],
            },
          ],
          preview: {
            select: { title: 'title', items: 'items' },
            prepare({ title, items }) {
              return {
                title: title || 'Info card',
                subtitle: `${Array.isArray(items) ? items.length : 0} items`,
              }
            },
          },
        },
      ],
    }),
    defineField({
      name: 'categories',
      title: 'Categories',
      type: 'array',
      of: [{ type: 'reference', to: [{ type: 'category' }] }],
      validation: (Rule) => Rule.min(1),
    }),
    defineField({
      name: 'subCategory',
      title: 'Sub Category',
      type: 'reference',
      to: [{ type: 'subCategory' }],
      options: {
        filter: () => ({ filter: '_type == "subCategory"' }),
      },
    }),
    defineField({
      name: 'stock',
      title: 'Stock',
      type: 'number',
      hidden: true,
    }),
    defineField({
      name: 'specsPdf',
      title: 'Specifications PDF (Legacy)',
      type: 'file',
      options: { accept: '.pdf' },
      description: 'Legacy single-PDF upload. Use Downloads section for multiple files.',
    }),
    defineField({
      name: 'faqs',
      title: 'FAQs',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'question', title: 'Question', type: 'string', validation: (Rule) => Rule.required() },
            { name: 'answer', title: 'Answer', type: 'text', validation: (Rule) => Rule.required() },
          ],
          preview: { select: { title: 'question' } },
        },
      ],
    }),
    defineField({
      name: 'additionalSections',
      title: 'Additional Sections',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'title', title: 'Section Title', type: 'string', validation: (Rule) => Rule.required() },
            { name: 'content', title: 'Section Content', type: 'text' },
          ],
          preview: { select: { title: 'title' } },
        },
      ],
    }),
    seoField,
  ],
})
