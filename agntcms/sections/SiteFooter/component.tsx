'use client'

import { EditableText, EditableRichText, EditableList, EditableLink, read } from '@agntcms/next/client'
import type { EditableSlot, SlotItem } from '@agntcms/next/client'
import { hrefOf, isExternalLink } from '@agntcms/next'
import { schema } from './schema'

type Column = SlotItem<typeof schema.columns.itemSchema>

interface Props {
  readonly brandPrimary: EditableSlot<'text', string>
  readonly brandSecondary: EditableSlot<'text', string>
  readonly tagline: EditableSlot<'richText', string>
  readonly columns: EditableSlot<'list', ReadonlyArray<Column>>
  readonly copyright: EditableSlot<'text', string>
  readonly locationLine: EditableSlot<'text', string>
}

function AuraMark() {
  return (
    <svg viewBox="0 0 40 40" width="24" height="24" fill="none" aria-hidden="true" className="text-ink shrink-0">
      <circle cx="20" cy="20" r="19" className="stroke-current" strokeWidth={1.2} />
      <circle cx="20" cy="20" r="13" className="stroke-current" strokeWidth={1.2} />
      <circle cx="20" cy="20" r="7" className="stroke-current" strokeWidth={1.2} />
      <circle cx="27" cy="20" r="3" className="fill-citron" />
    </svg>
  )
}

export function SiteFooterComponent({
  brandPrimary,
  brandSecondary,
  tagline,
  columns,
  copyright,
  locationLine,
}: Props) {
  return (
    <footer className="border-t border-ink-100 pb-12 pt-16 text-[13px]">
      <div className="mx-auto max-w-container px-8">
        <div className="mb-12 grid grid-cols-2 gap-8 md:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-1">
            <div className="mb-4 flex items-center gap-2.5 text-ink">
              <AuraMark />
              <span className="leading-none">
                <EditableText field={brandPrimary} as="span" className="font-display text-lg italic leading-none" />
                <EditableText field={brandSecondary} as="span" className="ml-0.5 text-[13px]" />
              </span>
            </div>
            <EditableRichText
              field={tagline}
              className="max-w-[280px] text-[13px] leading-relaxed text-ink-700 [&_p]:m-0"
            />
          </div>

          <EditableList
            field={columns}
            itemSchema={schema.columns.itemSchema}
            className="contents"
            renderItem={(column) => (
              <div>
                <EditableText
                  field={column.heading}
                  as="h6"
                  className="mb-4 text-xs font-medium uppercase tracking-[0.1em] text-ink-500"
                />
                <EditableList
                  field={column.links}
                  itemSchema={schema.columns.itemSchema.links.itemSchema}
                  className="flex flex-col gap-2"
                  renderItem={(item) => {
                    const link = read(item.link)
                    return (
                      <a
                        href={hrefOf(link) || '#'}
                        target={isExternalLink(link) ? '_blank' : undefined}
                        rel={isExternalLink(link) ? 'noreferrer' : undefined}
                        className="text-ink-700 transition-colors hover:text-ink"
                      >
                        <EditableLink field={item.link} className="cursor-pointer" />
                      </a>
                    )
                  }}
                />
              </div>
            )}
          />
        </div>

        <div className="flex flex-col gap-2 border-t border-ink-100 pt-8 text-xs text-ink-500 sm:flex-row sm:items-center sm:justify-between">
          <EditableText field={copyright} as="span" />
          <EditableText field={locationLine} as="span" className="font-mono" />
        </div>
      </div>
    </footer>
  )
}
