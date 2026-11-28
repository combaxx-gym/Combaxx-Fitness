import { defineField, defineType } from 'sanity'

const ICON_OPTIONS = [
  'settings',
  'star',
  'check-circle',
  'heart',
  'globe',
  'tool',
  'shield',
  'wrench',
  'zap',
  'award',
  'truck',
  'activity',
  'layers',
]

export const productDefaults = defineType({
  name: 'productDefaults',
  title: 'Product Page Defaults',
  type: 'document',
  description:
    'Shared trust badges and info cards shown on every product page. Override or hide per product if needed.',
  fields: [
    defineField({
      name: 'title',
      title: 'Internal Title',
      type: 'string',
      initialValue: 'Product Page Defaults',
      hidden: true,
    }),
    defineField({
      name: 'trustBadges',
      title: 'Trust Badge Cards',
      type: 'array',
      description: 'Top row of small cards (e.g. Commercial Grade, Warranty). Shown on all products unless overridden.',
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
              options: { list: ICON_OPTIONS },
              initialValue: 'star',
            },
          ],
          preview: {
            select: { title: 'label', subtitle: 'sublabel' },
          },
        },
      ],
      initialValue: [
        { label: 'Customizable Options', sublabel: 'Built To Spec', icon: 'settings' },
        { label: 'Commercial Grade', sublabel: 'Heavy Duty Build', icon: 'star' },
        { label: '5-Year Warranty', sublabel: 'Full Coverage', icon: 'check-circle' },
        { label: 'Expert Support', sublabel: '24/7 Available', icon: 'heart' },
        { label: 'Global Shipping', sublabel: 'Worldwide Delivery', icon: 'globe' },
        { label: 'Pro Installation', sublabel: 'Expert Setup', icon: 'tool' },
      ],
    }),
    defineField({
      name: 'infoCards',
      title: 'Info Cards (Installation / Warranty / etc.)',
      type: 'array',
      description:
        'Large cards under badges. Change heading (e.g. Warranty → Key Features) and edit the bullet list. Applies to all products unless overridden.',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'title',
              title: 'Heading',
              type: 'string',
              description: 'e.g. Installation, Warranty, Key Features',
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'icon',
              title: 'Icon',
              type: 'string',
              options: { list: ICON_OPTIONS },
              initialValue: 'wrench',
            },
            {
              name: 'items',
              title: 'Bullet List',
              type: 'array',
              of: [{ type: 'string' }],
              validation: (Rule) => Rule.min(1),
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
      initialValue: [
        {
          title: 'Installation',
          icon: 'wrench',
          items: [
            'Requires minimum 3m × 3m floor space',
            'Professional installation recommended',
            'Rubber flooring protection advised',
            'Assembly time: approximately 2–4 hours',
            'Technical specifications provided on request',
          ],
        },
        {
          title: 'Warranty',
          icon: 'shield',
          items: [
            '5-year warranty on frame and welds',
            '2-year warranty on cables and pulleys',
            '1-year warranty on upholstery and pads',
            'Lifetime warranty on structural components',
            'On-site service available in most regions',
          ],
        },
      ],
    }),
  ],
  preview: {
    prepare() {
      return { title: 'Product Page Defaults' }
    },
  },
})
