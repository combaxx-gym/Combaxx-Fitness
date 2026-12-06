/**
 * Renders Sanity SEO → Schema Markup (JSON-LD) into the page.
 * Accepts raw JSON string pasted in Studio (object or array).
 */
export default function JsonLd({ schema }: { schema?: string | null }) {
  if (!schema?.trim()) return null

  let json: unknown
  try {
    json = JSON.parse(schema)
  } catch {
    return null
  }

  if (json === null || (typeof json !== 'object' && !Array.isArray(json))) {
    return null
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }}
    />
  )
}
