import { TextField, RichTextField, ListField } from '@agntcms/next'

export const schema = {
  eyebrow: TextField,
  headline: RichTextField,
  specs: ListField({
    label: TextField,
    value: TextField,
    sub: RichTextField,
  }),
}
