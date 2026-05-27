import { TextField, RichTextField, ListField } from '@agntcms/next'

export const schema = {
  eyebrow: TextField,
  headline: RichTextField,
  addons: ListField({
    title: RichTextField,
    body: RichTextField,
    priceLabel: RichTextField,
  }),
}
