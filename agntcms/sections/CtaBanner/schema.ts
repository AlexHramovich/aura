import { TextField, RichTextField, LinkField } from '@agntcms/next'

export const schema = {
  eyebrow: TextField,
  headline: RichTextField,
  body: RichTextField,
  primaryCta: LinkField,
  secondaryCta: LinkField,
}
