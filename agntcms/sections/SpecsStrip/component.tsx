'use client'

import { EditableText, EditableRichText, EditableList } from '@agntcms/next/client'
import type { EditableSlot, SlotItem } from '@agntcms/next/client'
import { schema } from './schema'

type Spec = SlotItem<typeof schema.specs.itemSchema>

interface Props {
  readonly eyebrow: EditableSlot<'text', string>
  readonly headline: EditableSlot<'richText', string>
  readonly specs: EditableSlot<'list', ReadonlyArray<Spec>>
}

export function SpecsStripComponent({ eyebrow, headline, specs }: Props) {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-container px-8">
        <div className="mb-12 max-w-[720px]">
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

        <EditableList
          field={specs}
          itemSchema={schema.specs.itemSchema}
          className="grid grid-cols-1 gap-px border-y border-ink-100 bg-ink-100 sm:grid-cols-2 md:grid-cols-4"
          renderItem={(item) => (
            <div className="bg-paper px-6 py-8">
              <EditableText
                field={item.label}
                as="div"
                className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-500"
              />
              <EditableText
                field={item.value}
                as="div"
                className="mt-4 font-display text-[56px] italic leading-none tracking-[-0.01em] text-ink"
              />
              <EditableRichText
                field={item.sub}
                className="mt-2 text-xs leading-relaxed text-ink-600 [&_p]:m-0"
              />
            </div>
          )}
        />
      </div>
    </section>
  )
}
