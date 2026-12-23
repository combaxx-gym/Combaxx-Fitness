// Moves customer documents to private IDs. Deploy the website code first.
// Dry run:  node --env-file=.env scripts/make-leads-private.mjs
// One doc:  node --env-file=.env scripts/make-leads-private.mjs --apply --limit=1
// All docs: node --env-file=.env scripts/make-leads-private.mjs --apply
import assert from 'node:assert/strict'
import { createClient } from 'next-sanity'

const TYPES = ['inquiry', 'quoteRequest', 'visitorLead', 'review']

const privateId = id =>
  id.startsWith('drafts.') ? `drafts.private.${id.slice(7)}` : `private.${id}`
assert.equal(privateId('abc'), 'private.abc')
assert.equal(privateId('drafts.abc'), 'drafts.private.abc')

const apply = process.argv.includes('--apply')
const limitArg = process.argv.find(a => a.startsWith('--limit='))
const limit = limitArg ? Number(limitArg.slice(8)) : Infinity
assert.ok(limit > 0, '--limit must be a positive number')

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

const docs = await client.fetch(
  `*[_type in $types && !(_id in path("private.**")) && !(_id in path("drafts.private.**")) && !(_id in path("versions.**"))]`,
  { types: TYPES }
)
for (const type of TYPES) console.log(type, docs.filter(d => d._type === type).length)

if (!apply) {
  console.log('Dry run: nothing changed.')
} else {
  let moved = 0
  for (const { _rev, ...doc } of docs.slice(0, limit)) {
    // One transaction: the copy and the delete both happen, or neither does
    await client.transaction().create({ ...doc, _id: privateId(doc._id) }).delete(doc._id).commit()
    moved += 1
  }
  console.log(`Moved ${moved} of ${docs.length} documents.`)
}
