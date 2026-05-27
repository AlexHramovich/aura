import { TextField, RichTextField, LinkField, ListField } from '@agntcms/next'

export const schema = {
  eyebrow: TextField,
  headline: RichTextField,
  lead: RichTextField,
  features: ListField({
    num: TextField,
    title: RichTextField,
    body: RichTextField,
    statValue: TextField,
    statLabel: TextField,
    link: LinkField,
  }),
}
