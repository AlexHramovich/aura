'use client'

import { EditableText, EditableRichText, EditableList } from '@agntcms/next/client'
import type { EditableSlot, SlotItem } from '@agntcms/next/client'
import { schema } from './schema'

type Quote = SlotItem<typeof schema.quotes.itemSchema>

interface Props {
  readonly eyebrow: EditableSlot<'text', string>
  readonly quotes: EditableSlot<'list', ReadonlyArray<Quote>>
}

export function PressQuotesComponent({ eyebrow, quotes }: Props) {
  return (
    <section className="border-y border-ink-100 bg-paper py-16">
      <div className="mx-auto max-w-container px-8">
        <EditableText
          field={eyebrow}
          as="div"
          className="mb-10 text-[11px] font-medium uppercase tracking-[0.12em] text-ink-500"
        />
        <EditableList
          field={quotes}
          itemSchema={schema.quotes.itemSchema}
          className="grid grid-cols-1 gap-8 md:grid-cols-3"
          renderItem={(item) => (
            <div>
              <EditableRichText
                field={item.quote}
                className="font-display text-[22px] italic leading-[1.2] text-ink [&_p]:m-0 before:content-['“'] before:-ml-[0.3em] before:opacity-50"
              />
              <EditableText
                field={item.byline}
                as="div"
                className="mt-4 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-500"
              />
            </div>
          )}
        />
      </div>
    </section>
  )
}
