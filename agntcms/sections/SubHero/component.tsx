'use client'

import { EditableText, EditableRichText, EditableList } from '@agntcms/next/client'
import type { EditableSlot, SlotItem } from '@agntcms/next/client'
import { schema } from './schema'

type MetaRow = SlotItem<typeof schema.metaRows.itemSchema>

interface Props {
  readonly eyebrow: EditableSlot<'text', string>
  readonly headline: EditableSlot<'richText', string>
  readonly lead: EditableSlot<'richText', string>
  readonly metaRows: EditableSlot<'list', ReadonlyArray<MetaRow>>
}

export function SubHeroComponent({ eyebrow, headline, lead, metaRows }: Props) {
  return (
    <section className="relative overflow-hidden bg-ink text-paper bg-[radial-gradient(circle,rgba(212,242,92,0.14)_0.8px,transparent_1px)] [background-size:24px_24px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[55%] top-[-20%] h-[110%] w-[60%] bg-[radial-gradient(circle,rgba(212,242,92,0.18),transparent_55%)] blur-[80px]"
      />
      <div className="relative mx-auto max-w-container px-8 pb-20 pt-24">
        <div className="grid items-end gap-16 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <EditableText
              field={eyebrow}
              as="span"
              className="text-[11px] font-medium uppercase tracking-[0.12em] text-paper/55"
            />
            <EditableRichText
              field={headline}
              className="mt-6 [&_h1]:m-0 [&_h1]:font-display [&_h1]:text-[clamp(48px,7vw,84px)] [&_h1]:font-normal [&_h1]:italic [&_h1]:leading-[0.98] [&_h1]:tracking-[-0.02em] [&_h1]:text-paper"
            />
            <EditableRichText
              field={lead}
              className="mt-7 max-w-[540px] text-[19px] leading-relaxed text-ink-300 [&_p]:m-0"
            />
          </div>

          <EditableList
            field={metaRows}
            itemSchema={schema.metaRows.itemSchema}
            className="flex flex-col gap-3 font-mono text-xs text-ink-400"
            renderItem={(item) => (
              <div className="flex justify-between border-t border-ink-800 pt-3">
                <EditableText field={item.label} as="span" />
                <EditableText field={item.value} as="span" className="text-paper" />
              </div>
            )}
          />
        </div>
      </div>
    </section>
  )
}
