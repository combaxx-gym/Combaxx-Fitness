import { createClient } from 'next-sanity'
import { apiVersion, dataset, projectId } from '../env'

export const writeClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  token: process.env.SANITY_WRITE_TOKEN,
})

/** Sanity hides IDs containing a dot from logged-out readers; the trailing dot makes it generate the rest. */
export const PRIVATE_ID_PREFIX = 'private.'

/** Product records are public, so each price lives in its own private document. */
export const priceDocId = (productId: string) => `${PRIVATE_ID_PREFIX}price-${productId}`
