import { defineField, defineType } from 'sanity'

/** Shared Alt Text field — appears under every image after upload */
export const altTextField = defineField({
  name: 'alt',
  title: 'Alt Text',
  type: 'string',
  description:
    'SEO & accessibility — short description of this image (Google + screen readers). Required for good SEO.',
  validation: (Rule) =>
    Rule.required().warning('Add Alt Text for SEO').max(160).warning('Keep under ~160 characters'),
})

/**
 * Reusable Sanity image type WITH Alt Text.
 * Register in schemaTypes/index.ts, then use `type: 'altImage'` everywhere.
 */
export const altImage = defineType({
  name: 'altImage',
  title: 'Image (with Alt Text)',
  type: 'image',
  options: { hotspot: true },
  fields: [altTextField],
  preview: {
    select: { alt: 'alt', media: 'asset' },
    prepare({ alt, media }) {
      return {
        title: alt || 'Image (add Alt Text)',
        media,
      }
    },
  },
})

/**
 * Blog body image — Alt Text + caption under the image.
 */
export const altImageWithCaption = defineType({
  name: 'altImageWithCaption',
  title: 'Image (Alt + Caption)',
  type: 'image',
  options: { hotspot: true },
  fields: [
    altTextField,
    defineField({
      name: 'caption',
      title: 'Caption (shown under image)',
      type: 'string',
    }),
  ],
  preview: {
    select: { alt: 'alt', caption: 'caption', media: 'asset' },
    prepare({ alt, caption, media }) {
      return {
        title: alt || caption || 'Image (add Alt Text)',
        subtitle: caption || undefined,
        media,
      }
    },
  },
})

type ImageWithAltOpts = {
  name: string
  title: string
  description?: string
  required?: boolean
  hidden?: boolean
}

/** Document field helper — uses registered `altImage` type */
export function imageWithAlt({
  name,
  title,
  description,
  required,
  hidden,
}: ImageWithAltOpts) {
  return defineField({
    name,
    title,
    type: 'altImage',
    description,
    hidden,
    validation: required ? (Rule) => Rule.required() : undefined,
  })
}
