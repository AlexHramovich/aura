import { TextField, RichTextField, BooleanField, ListField } from '@agntcms/next'

export const schema = {
  eyebrow: TextField,
  headline: RichTextField,
  // Exactly three tier columns map to the c1 / c2 / c3 row cells.
  columns: ListField({
    name: TextField,
    price: TextField,
    sub: TextField,
    spotlight: BooleanField,
  }),
  groups: ListField({
    name: TextField,
    rows: ListField({
      feature: TextField,
      c1: TextField,
      c2: TextField,
      c3: TextField,
    }),
  }),
}
