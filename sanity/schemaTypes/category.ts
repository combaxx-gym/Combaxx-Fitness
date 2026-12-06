import { defineField, defineType } from 'sanity'
import { seoField } from './seo'
import { imageWithAlt } from './altImage'

export const category = defineType({
  name: 'category',
  title: 'Category',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Category Name',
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
    imageWithAlt({
      name: 'image',
      title: 'Card Image',
      description: 'Card / mega-menu image — add Alt Text for SEO',
    }),
    imageWithAlt({
      name: 'heroImage',
      title: 'Hero Banner Image',
      description: 'Category page hero banner — add Alt Text for SEO',
    }),
    defineField({
      name: 'tagline',
      title: 'Tagline',
      type: 'string',
      description: 'Short marketing tagline e.g. "Built for Professional Gyms"',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      description: 'Category description shown on the category page',
    }),
    defineField({
      name: 'faqs',
      title: 'FAQs',
      type: 'array',
      description: 'Frequently asked questions specific to this category',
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
      name: 'products',
      title: 'Products',
      type: 'array',
      description: 'Select products that belong to this category',
      of: [{ type: 'reference', to: [{ type: 'product' }] }],
    }),
    seoField,
  ],
})
