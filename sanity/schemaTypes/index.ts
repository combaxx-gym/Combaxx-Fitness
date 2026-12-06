import { type SchemaTypeDefinition } from 'sanity'
import { product } from './product'
import { category } from './category'
import { subCategory } from './subCategory'
import { inquiry } from './inquiry'
import { review } from './review'
import { story } from './story'
import { post } from './post'
import { visitorLead } from './visitorLead'
import { quoteRequest } from './quoteRequest'
import { productDefaults } from './productDefaults'
import { seo } from './seo'
import { altImage, altImageWithCaption } from './altImage'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    altImage,
    altImageWithCaption,
    seo,
    product,
    category,
    subCategory,
    inquiry,
    review,
    story,
    post,
    visitorLead,
    quoteRequest,
    productDefaults,
  ],
}
