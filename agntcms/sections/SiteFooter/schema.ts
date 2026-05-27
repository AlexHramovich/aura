import { TextField, RichTextField, LinkField, ListField } from '@agntcms/next'

export const schema = {
  brandPrimary: { kind: 'text' as const, default: 'Aura' },
  brandSecondary: { kind: 'text' as const, default: 'Labs' },
  tagline: RichTextField,
  columns: ListField({
    heading: TextField,
    links: ListField({
      link: LinkField,
    }),
  }),
  copyright: TextField,
  locationLine: TextField,
}
