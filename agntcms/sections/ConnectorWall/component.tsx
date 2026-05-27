'use client'

import { EditableText, EditableRichText, EditableList, EditableLink, read, isSlotInPreview } from '@agntcms/next/client'
import type { EditableSlot, SlotItem } from '@agntcms/next/client'
import { hrefOf, isExternalLink } from '@agntcms/next'
import type { LinkValue } from '@agntcms/next'
import { schema } from './schema'

type Connector = SlotItem<typeof schema.connectors.itemSchema>

interface Props {
  readonly eyebrow: EditableSlot<'text', string>
  readonly headline: EditableSlot<'richText', string>
  readonly cta: EditableSlot<'link', LinkValue>
  readonly connectors: EditableSlot<'list', ReadonlyArray<Connector>>
}

const GLYPH_CLASS: Record<string, string> = {
  serif: 'font-display text-[24px] italic',
  mono: 'font-mono text-xs font-medium tracking-[0.04em]',
}

export function ConnectorWallComponent({ eyebrow, headline, cta, connectors }: Props) {
  const ctaValue = read(cta)
  const showCta = Boolean(hrefOf(ctaValue)) || isSlotInPreview(cta)

  return (
    <section className="border-y border-ink-100 bg-paper py-20">
      <div className="mx-auto max-w-container px-8">
        <div className="mb-12 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <EditableText
              field={eyebrow}
              as="span"
              className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-500"
            />
            <EditableRichText
              field={headline}
              className="mt-3 [&_h2]:m-0 [&_h2]:font-display [&_h2]:text-[clamp(28px,3.4vw,44px)] [&_h2]:font-normal [&_h2]:italic [&_h2]:leading-[1.05] [&_h2]:tracking-[-0.01em] [&_h2]:text-ink"
            />
          </div>
          {showCta && (
            <a
              href={hrefOf(ctaValue) || '#'}
              target={isExternalLink(ctaValue) ? '_blank' : undefined}
              rel={isExternalLink(ctaValue) ? 'noreferrer' : undefined}
              className="shrink-0"
            >
              <EditableLink
                field={cta}
                className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-ink-200 px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-ink-50"
              />
            </a>
          )}
        </div>

        <EditableList
          field={connectors}
          itemSchema={schema.connectors.itemSchema}
          className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-ink-100 bg-ink-100 sm:grid-cols-3 md:grid-cols-6"
          renderItem={(item) => (
            <div className="flex min-h-[110px] flex-col items-center justify-center gap-2.5 bg-paper px-4 py-6 text-center">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-md border border-ink-200 text-ink-700 ${
                  GLYPH_CLASS[read(item.glyphStyle)] ?? GLYPH_CLASS.serif
                }`}
              >
                <EditableText field={item.glyph} as="span" />
              </span>
              <EditableText field={item.name} as="span" className="text-[13px] font-medium text-ink" />
              <EditableText field={item.meta} as="span" className="font-mono text-[10px] text-ink-500" />
            </div>
          )}
        />
      </div>
    </section>
  )
}
