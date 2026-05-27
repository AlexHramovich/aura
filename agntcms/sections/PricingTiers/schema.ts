import { TextField, RichTextField, BooleanField, LinkField, ListField } from '@agntcms/next'

export const schema = {
  eyebrow: TextField,
  headline: RichTextField,
  saveNote: TextField,
  tiers: ListField({
    eyebrow: TextField,
    name: RichTextField,
    description: RichTextField,
    priceAnnual: TextField,
    priceMonthly: TextField,
    priceSub: TextField,
    featured: BooleanField,
    features: ListField({
      text: TextField,
    }),
    cta: LinkField,
  }),
}
