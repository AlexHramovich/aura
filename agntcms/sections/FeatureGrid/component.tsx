'use client'

import { EditableText, EditableRichText, EditableList, read } from '@agntcms/next/client'
import type { EditableSlot, SlotItem } from '@agntcms/next/client'
import { hrefOf, isExternalLink } from '@agntcms/next'
import { schema } from './schema'

type Feature = SlotItem<typeof schema.features.itemSchema>

interface Props {
  readonly eyebrow: EditableSlot<'text', string>
  readonly headline: EditableSlot<'richText', string>
  readonly lead: EditableSlot<'richText', string>
  readonly features: EditableSlot<'list', ReadonlyArray<Feature>>
}

export function FeatureGridComponent({ eyebrow, headline, lead, features }: Props) {
  return (
    <section className="mx-auto max-w-container px-8 py-24">
      <div className="mb-16 flex flex-col justify-between gap-12 md:flex-row md:items-end">
        <div>
          <EditableText
            field={eyebrow}
            as="span"
            className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-500"
          />
          <EditableRichText
            field={headline}
            className="mt-4 [&_h2]:m-0 [&_h2]:font-display [&_h2]:text-[clamp(36px,5vw,60px)] [&_h2]:font-normal [&_h2]:italic [&_h2]:leading-[1.02] [&_h2]:tracking-[-0.015em] [&_h2]:text-ink"
          />
        </div>
        <EditableRichText
          field={lead}
          className="max-w-[420px] text-lg leading-relaxed text-ink-700 [&_p]:m-0"
        />
      </div>

      <EditableList
        field={features}
        itemSchema={schema.features.itemSchema}
        className="grid grid-cols-1 gap-px border-y border-ink-100 bg-ink-100 md:grid-cols-3"
        renderItem={(item) => {
          const link = read(item.link)
          return (
            <a
              href={hrefOf(link) || '#'}
              target={isExternalLink(link) ? '_blank' : undefined}
              rel={isExternalLink(link) ? 'noreferrer' : undefined}
              className="group flex h-full min-h-[320px] flex-col gap-4 bg-paper px-8 py-10 transition-colors hover:bg-paper-200"
            >
              <EditableText field={item.num} as="span" className="font-mono text-[11px] uppercase text-ink-500" />
              <EditableRichText
                field={item.title}
                className="[&_h3]:m-0 [&_h3]:font-display [&_h3]:text-[36px] [&_h3]:font-normal [&_h3]:italic [&_h3]:leading-[1.02] [&_h3]:tracking-[-0.01em] [&_h3]:text-ink"
              />
              <EditableRichText
                field={item.body}
                className="text-[15px] leading-relaxed text-ink-700 [&_p]:m-0"
              />
              <div className="mt-auto border-t border-dashed border-ink-200 pt-6">
                <EditableText
                  field={item.statValue}
                  as="div"
                  className="text-[36px] font-medium leading-none tracking-[-0.02em] text-ink"
                />
                <EditableText field={item.statLabel} as="div" className="mt-1 text-xs text-ink-600" />
              </div>
            </a>
          )
        }}
      />
    </section>
  )
}
