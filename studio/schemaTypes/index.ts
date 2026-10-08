import {defineArrayMember, defineField, defineType} from 'sanity'

const image = (name: string, title?: string) =>
  defineField({name, title, type: 'image', options: {hotspot: true}, fields: [{name: 'alt', type: 'string', title: 'Alt text'}]})

const order = defineField({name: 'order', type: 'number', description: 'Lower numbers show first.'})

export const tool = defineType({
  name: 'tool',
  title: 'Tool',
  type: 'document',
  fields: [defineField({name: 'name', type: 'string', validation: (r) => r.required()}), {...image('logo'), validation: (r) => r.required()}],
})

export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'slug', type: 'slug', options: {source: 'title'}, validation: (r) => r.required()}),
    {...order, description: 'Lower numbers show first on the Work page and homepage.'},
    defineField({name: 'featured', title: 'Show on homepage', type: 'boolean', initialValue: false}),
    defineField({name: 'summary', type: 'text', rows: 3, validation: (r) => r.required()}),
    {...image('cardImage', 'Card image'), validation: (r) => r.required()},
    image('heroImage', 'Hero image'),
    image('overviewImage', 'Overview image'),
    defineField({name: 'tools', type: 'array', of: [defineArrayMember({type: 'reference', to: [{type: 'tool'}]})]}),
    defineField({name: 'websiteUrl', title: 'Website URL', type: 'url'}),
    defineField({name: 'videoUrl', title: 'Video overview URL', type: 'url'}),
    defineField({name: 'launchDate', title: 'Launch date', type: 'date'}),
    defineField({name: 'body', type: 'array', of: [defineArrayMember({type: 'block'})]}),
    defineField({name: 'gallery', type: 'array', of: [defineArrayMember({type: 'image'})]}),
    defineField({name: 'seoDescription', title: 'SEO description', type: 'text', rows: 2}),
  ],
  orderings: [{title: 'Order', name: 'order', by: [{field: 'order', direction: 'asc'}]}],
})

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimonial',
  type: 'document',
  fields: [
    defineField({name: 'name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'quote', type: 'text', rows: 5, validation: (r) => r.required()}),
    image('image'),
    defineField({name: 'role', title: 'Role and company', type: 'string'}),
    defineField({name: 'industry', title: 'Company description', type: 'string'}),
    order,
    defineField({name: 'project', type: 'reference', to: [{type: 'project'}]}),
  ],
  orderings: [{title: 'Order', name: 'order', by: [{field: 'order', direction: 'asc'}]}],
})

export const teamMember = defineType({
  name: 'teamMember',
  title: 'Team member',
  type: 'document',
  fields: [
    defineField({name: 'name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'role', type: 'string', validation: (r) => r.required()}),
    {...image('image'), validation: (r) => r.required()},
    order,
  ],
  orderings: [{title: 'Order', name: 'order', by: [{field: 'order', direction: 'asc'}]}],
})

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({name: 'siteName', type: 'string'}),
    defineField({name: 'bookCallUrl', title: 'Book a call URL', type: 'url'}),
    image('logo', 'Logo (nav)'),
    image('logoIcon', 'Logo icon (footer)'),
    image('favicon'),
    image('webclip', 'Loader / touch icon'),
    image('spiderWeb', 'Spider web background'),
    image('smoke', 'Hero smoke'),
    image('heroPoster', 'Hero video poster'),
    defineField({name: 'heroVideoMp4', title: 'Hero video (MP4)', type: 'file'}),
    defineField({name: 'heroVideoWebm', title: 'Hero video (WebM)', type: 'file'}),
    defineField({name: 'heroSplineUrl', title: 'Hero Spline scene URL', type: 'url'}),
    image('whoImage', 'Who we are background'),
    image('workHeroImage', 'Work and About hero background'),
    image('testimonialIcon', 'Testimonials quote icon (About page)'),
    image('footerBackground', 'Footer background'),
    defineField({name: 'footerSplineUrl', title: 'Footer Spline scene URL', type: 'url'}),
    defineField({name: 'address', title: 'Corporate address', type: 'text', rows: 3}),
    defineField({
      name: 'socialLinks',
      title: 'Social links',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'socialLink',
          fields: [defineField({name: 'platform', type: 'string'}), defineField({name: 'url', type: 'url'}), image('icon')],
        }),
      ],
    }),
  ],
})

const splineFields = [
  defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
  order,
  defineField({name: 'text', type: 'text', rows: 3}),
  image('image', 'Image (mobile fallback)'),
  defineField({name: 'splineUrl', title: 'Spline scene URL', type: 'url'}),
]

export const service = defineType({
  name: 'service',
  title: 'Service',
  type: 'document',
  fields: [
    ...splineFields.slice(0, 2),
    defineField({name: 'tags', type: 'array', of: [defineArrayMember({type: 'string'})]}),
    defineField({name: 'text', title: 'Back of card text', type: 'text', rows: 4}),
    ...splineFields.slice(3),
    defineField({name: 'offsetIcon', title: 'Nudge icon up and scale (bulb)', type: 'boolean', initialValue: false}),
  ],
  orderings: [{title: 'Order', name: 'order', by: [{field: 'order', direction: 'asc'}]}],
})

export const feature = defineType({name: 'feature', title: 'How we are different', type: 'document', fields: splineFields, orderings: [{title: 'Order', name: 'order', by: [{field: 'order', direction: 'asc'}]}]})

export const value = defineType({name: 'value', title: 'Culture value', type: 'document', fields: splineFields, orderings: [{title: 'Order', name: 'order', by: [{field: 'order', direction: 'asc'}]}]})

export const toolCategory = defineType({
  name: 'toolCategory',
  title: 'Tool category',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    order,
    defineField({
      name: 'tools',
      type: 'array',
      of: [defineArrayMember({type: 'object', name: 'toolItem', fields: [defineField({name: 'name', type: 'string'}), image('icon')]})],
    }),
  ],
  orderings: [{title: 'Order', name: 'order', by: [{field: 'order', direction: 'asc'}]}],
})

export const schemaTypes = [siteSettings, project, testimonial, teamMember, tool, service, feature, value, toolCategory]
