import { TextField, RichTextField, ListField } from '@agntcms/next'

export const schema = {
  eyebrow: TextField,
  headline: RichTextField,
  intro: RichTextField,
  items: ListField({
    question: TextField,
    answer: RichTextField,
  }),
}
