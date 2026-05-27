import { TextField, LinkField, ListField } from '@agntcms/next'

export const schema = {
  // Wordmark split into two faces: "Aura" (serif italic) + "Labs" (sans).
  brandPrimary: { kind: 'text' as const, default: 'Aura' },
  brandSecondary: { kind: 'text' as const, default: 'Labs' },
  navItems: ListField({
    link: LinkField,
  }),
  signInCta: LinkField,
  primaryCta: LinkField,
}
