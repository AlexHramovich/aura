import { TextField, RichTextField, LinkField, ListField } from '@agntcms/next'

export const schema = {
  eyebrow: TextField,
  headline: RichTextField,
  quote: RichTextField,
  byline: TextField,
  cta: LinkField,
  stats: ListField({
    value: TextField,
    label: TextField,
  }),
}
