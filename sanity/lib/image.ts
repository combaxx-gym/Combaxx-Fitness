import { createImageUrlBuilder } from '@sanity/image-url'
import { SanityImageSource } from "@sanity/image-url";

import { dataset, projectId } from '../env'

// https://www.sanity.io/docs/image-url
const builder = createImageUrlBuilder({ projectId: projectId || '', dataset: dataset || '' })

export const urlFor = (source: SanityImageSource) => {
  return builder.image(source)
}

/** Read Alt Text from a Sanity image object (schema field `alt`) */
export function imageAlt(source: unknown, fallback = ''): string {
  if (source && typeof source === 'object' && 'alt' in source) {
    const value = (source as { alt?: unknown }).alt
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return fallback
}
