import { TextField, RichTextField, BooleanField, LinkField, ListField } from '@agntcms/next'

export const schema = {
  eyebrow: TextField,
  headline: RichTextField,
  lead: RichTextField,
  cases: ListField({
    industry: TextField,
    title: RichTextField,
    body: RichTextField,
    featured: BooleanField,
    stats: ListField({
      value: TextField,
      label: TextField,
    }),
    link: LinkField,
  }),
}
