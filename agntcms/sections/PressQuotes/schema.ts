import { TextField, RichTextField, ListField } from '@agntcms/next'

export const schema = {
  eyebrow: TextField,
  quotes: ListField({
    quote: RichTextField,
    byline: TextField,
  }),
}
