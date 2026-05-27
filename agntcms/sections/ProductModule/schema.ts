import { TextField, RichTextField, LinkField, SelectField, ListField } from '@agntcms/next'

export const schema = {
  eyebrow: TextField,
  headline: RichTextField,
  body: RichTextField,
  bullets: ListField({
    label: TextField,
    text: RichTextField,
  }),
  cta: LinkField,
  // Which baked product visual to render alongside the copy.
  visual: SelectField([
    { value: 'monitor', label: 'Monitor — live KPI grid' },
    { value: 'connect', label: 'Connect — source/destination schematic' },
    { value: 'forecast', label: 'Forecast — model-builder canvas' },
  ]),
  // Which side the visual sits on (desktop).
  imageSide: SelectField([
    { value: 'left', label: 'Visual on left' },
    { value: 'right', label: 'Visual on right' },
  ]),
}
