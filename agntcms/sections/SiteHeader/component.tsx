'use client'

import { EditableText, EditableList, EditableLink, read } from '@agntcms/next/client'
import type { EditableSlot, SlotItem } from '@agntcms/next/client'
import { hrefOf, isExternalLink } from '@agntcms/next'
import type { LinkValue } from '@agntcms/next'
import { schema } from './schema'

type NavItem = SlotItem<typeof schema.navItems.itemSchema>

interface Props {
  readonly brandPrimary: EditableSlot<'text', string>
  readonly brandSecondary: EditableSlot<'text', string>
  readonly navItems: EditableSlot<'list', ReadonlyArray<NavItem>>
  readonly signInCta: EditableSlot<'link', LinkValue>
  readonly primaryCta: EditableSlot<'link', LinkValue>
}

function AuraMark() {
  return (
    <svg viewBox="0 0 40 40" width="28" height="28" fill="none" aria-hidden="true" className="text-ink shrink-0">
      <circle cx="20" cy="20" r="19" className="stroke-current" strokeWidth={1.2} />
      <circle cx="20" cy="20" r="13" className="stroke-current" strokeWidth={1.2} />
      <circle cx="20" cy="20" r="7" className="stroke-current" strokeWidth={1.2} />
      <circle cx="27" cy="20" r="3" className="fill-citron" />
    </svg>
  )
}

export function SiteHeaderComponent({
  brandPrimary,
  brandSecondary,
  navItems,
  signInCta,
  primaryCta,
}: Props) {
  const signIn = read(signInCta)
  const primary = read(primaryCta)

  return (
    <nav className="sticky top-0 z-50 border-b border-ink-100 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-container items-center gap-8 px-8">
        <a href="/" className="flex items-center gap-2.5 text-ink">
          <AuraMark />
          <span className="leading-none">
            <EditableText field={brandPrimary} as="span" className="font-display text-[22px] italic leading-none" />
            <EditableText field={brandSecondary} as="span" className="ml-0.5 text-sm" />
          </span>
        </a>

        <EditableList
          field={navItems}
          itemSchema={schema.navItems.itemSchema}
          className="hidden items-center gap-6 text-sm text-ink-700 md:flex"
          renderItem={(item) => {
            const link = read(item.link)
            return (
              <a
                href={hrefOf(link) || '#'}
                target={isExternalLink(link) ? '_blank' : undefined}
                rel={isExternalLink(link) ? 'noreferrer' : undefined}
                className="transition-colors hover:text-ink"
              >
                <EditableLink field={item.link} className="cursor-pointer" />
              </a>
            )
          }}
        />

        <div className="ml-auto flex items-center gap-3 text-sm">
          <a
            href={hrefOf(signIn) || '#'}
            target={isExternalLink(signIn) ? '_blank' : undefined}
            rel={isExternalLink(signIn) ? 'noreferrer' : undefined}
            className="hidden text-ink-700 transition-colors hover:text-ink sm:inline-flex"
          >
            <EditableLink field={signInCta} className="cursor-pointer" />
          </a>
          <a
            href={hrefOf(primary) || '#'}
            target={isExternalLink(primary) ? '_blank' : undefined}
            rel={isExternalLink(primary) ? 'noreferrer' : undefined}
          >
            <EditableLink
              field={primaryCta}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-citron px-4 py-2 font-medium text-ink transition-colors hover:bg-citron-500"
            />
          </a>
        </div>
      </div>
    </nav>
  )
}
