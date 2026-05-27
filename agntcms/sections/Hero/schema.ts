import { TextField, RichTextField, LinkField } from '@agntcms/next'

export const schema = {
  eyebrow: TextField,
  headline: RichTextField,
  lead: RichTextField,
  primaryCta: LinkField,
  secondaryCta: LinkField,
}
