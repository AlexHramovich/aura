import { TextField, RichTextField, LinkField, SelectField, ListField } from '@agntcms/next'

export const schema = {
  eyebrow: TextField,
  headline: RichTextField,
  cta: LinkField,
  connectors: ListField({
    glyph: TextField,
    glyphStyle: SelectField([
      { value: 'serif', label: 'Serif' },
      { value: 'mono', label: 'Mono' },
    ]),
    name: TextField,
    meta: TextField,
  }),
}
