'use client'

import { EditableText, EditableRichText, EditableList, EditableLink, read, isSlotInPreview } from '@agntcms/next/client'
import type { EditableSlot, SlotItem } from '@agntcms/next/client'
import { hrefOf, isExternalLink } from '@agntcms/next'
import type { LinkValue } from '@agntcms/next'
import { schema } from './schema'

type Stat = SlotItem<typeof schema.stats.itemSchema>

interface Props {
  readonly eyebrow: EditableSlot<'text', string>
  readonly headline: EditableSlot<'richText', string>
  readonly quote: EditableSlot<'richText', string>
  readonly byline: EditableSlot<'text', string>
  readonly cta: EditableSlot<'link', LinkValue>
  readonly stats: EditableSlot<'list', ReadonlyArray<Stat>>
}

export function CaseHighlightComponent({ eyebrow, headline, quote, byline, cta, stats }: Props) {
  const ctaValue = read(cta)
  const showCta = Boolean(hrefOf(ctaValue)) || isSlotInPreview(cta)

  return (
    <section className="bg-ink text-paper">
      <div className="mx-auto max-w-container px-8 py-32">
        <div className="mb-16">
          <EditableText
            field={eyebrow}
            as="span"
            className="text-[11px] font-medium uppercase tracking-[0.12em] text-paper/55"
          />
          <EditableRichText
            field={headline}
            className="mt-4 [&_h2]:m-0 [&_h2]:font-display [&_h2]:text-[clamp(36px,5vw,60px)] [&_h2]:font-normal [&_h2]:italic [&_h2]:leading-[1.04] [&_h2]:tracking-[-0.015em] [&_h2]:text-paper"
          />
        </div>

        <div className="grid items-center gap-16 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <EditableRichText
              field={quote}
              className="font-display text-[clamp(26px,3.4vw,36px)] italic leading-[1.15] text-paper [&_p]:m-0 before:content-['“'] before:-ml-[0.4em] before:opacity-60"
            />
            <EditableText field={byline} as="div" className="mt-6 text-[13px] text-ink-400" />
            {showCta && (
              <a
                href={hrefOf(ctaValue) || '#'}
                target={isExternalLink(ctaValue) ? '_blank' : undefined}
                rel={isExternalLink(ctaValue) ? 'noreferrer' : undefined}
                className="mt-10 inline-block"
              >
                <EditableLink
                  field={cta}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-paper px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-white"
                />
              </a>
            )}
          </div>

          <EditableList
            field={stats}
            itemSchema={schema.stats.itemSchema}
            className="grid grid-cols-2 gap-x-6 gap-y-8"
            renderItem={(item) => (
              <div className="border-t border-ink-700 pt-4">
                <EditableText
                  field={item.value}
                  as="div"
                  className="font-display text-[clamp(40px,4.5vw,60px)] italic leading-none tracking-[-0.01em] text-paper"
                />
                <EditableText field={item.label} as="div" className="mt-2 text-xs leading-snug text-ink-400" />
              </div>
            )}
          />
        </div>
      </div>
    </section>
  )
}
