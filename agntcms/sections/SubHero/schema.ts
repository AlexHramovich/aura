import { TextField, RichTextField, ListField } from '@agntcms/next'

export const schema = {
  eyebrow: TextField,
  headline: RichTextField,
  lead: RichTextField,
  metaRows: ListField({
    label: TextField,
    value: TextField,
  }),
}
