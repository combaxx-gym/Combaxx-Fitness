// Moves product prices out of the public product records. Deploy the website code first.
// Dry run: node --env-file=.env scripts/make-prices-private.mjs
// Apply:   node --env-file=.env scripts/make-prices-private.mjs --apply
import assert from 'node:assert/strict'
import { createClient } from 'next-sanity'

const token = process.env.SANITY_WRITE_TOKEN
assert.ok(token, 'SANITY_WRITE_TOKEN is missing')

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: '2025-01-22',
  useCdn: false,
  perspective: 'raw',
  token,
})

const docs = await client.fetch(`*[_type == "product" && defined(price)]{ _id, price }`)
const drafts = docs.filter(d => d._id.includes('.'))
assert.equal(drafts.length, 0, `Drafts with a price need a manual look: ${drafts.map(d => d._id)}`)
console.log(`${docs.length} products have a public price`)

if (process.argv.includes('--apply')) {
  const tx = client.transaction()
  for (const { _id, price } of docs) {
    // createIfNotExists: a price already saved from the dashboard is newer
    tx.createIfNotExists({ _id: `private.price-${_id}`, _type: 'productPrice', price })
    tx.patch(_id, p => p.unset(['price']))
  }
  if (docs.length) await tx.commit()
  console.log(`Moved ${docs.length} prices.`)
} else {
  console.log('Dry run: nothing changed.')
}
