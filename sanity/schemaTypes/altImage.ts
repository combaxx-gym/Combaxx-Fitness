import { defineField } from 'sanity'

/** Shared Alt Text field for every Sanity image upload */
export const altTextField = defineField({
  name: 'alt',
  title: 'Alt Text',
  type: 'string',
  description: 'SEO & accessibility — short description of the image (shown if image fails to load / used by Google)',
  validation: (Rule) => Rule.max(160).warning('Keep under ~160 characters'),
})

type ImageWithAltOpts = {
  name: string
  title: string
  description?: string
  required?: boolean
  hidden?: boolean
}

/** Document-level image field with Alt Text */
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
    type: 'image',
    options: { hotspot: true },
    description,
    hidden,
    fields: [altTextField],
    validation: required ? (Rule) => Rule.required() : undefined,
  })
}

/** For use inside `of: [...]` arrays / nested objects */
export function imageTypeWithAlt(
  extraFields: Array<{ name: string; title: string; type: string; [key: string]: unknown }> = [],
) {
  return {
    type: 'image' as const,
    options: { hotspot: true },
    fields: [altTextField, ...extraFields],
  }
}
