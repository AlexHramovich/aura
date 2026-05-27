'use client'

import { EditableText, EditableRichText, EditableList } from '@agntcms/next/client'
import type { EditableSlot, SlotItem } from '@agntcms/next/client'
import { schema } from './schema'

type AddOn = SlotItem<typeof schema.addons.itemSchema>

interface Props {
  readonly eyebrow: EditableSlot<'text', string>
  readonly headline: EditableSlot<'richText', string>
  readonly addons: EditableSlot<'list', ReadonlyArray<AddOn>>
}

export function AddOnsComponent({ eyebrow, headline, addons }: Props) {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-container px-8">
        <div className="mb-8">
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
          field={addons}
          itemSchema={schema.addons.itemSchema}
          className="grid grid-cols-1 gap-px overflow-hidden rounded-md border border-ink-100 bg-ink-100 md:grid-cols-3"
          renderItem={(item) => (
            <div className="flex h-full flex-col gap-3 bg-paper px-7 py-8">
              <EditableRichText
                field={item.title}
                className="[&_h3]:m-0 [&_h3]:font-display [&_h3]:text-[26px] [&_h3]:font-normal [&_h3]:italic [&_h3]:tracking-[-0.01em] [&_h3]:text-ink"
              />
              <EditableRichText
                field={item.body}
                className="text-[13px] leading-relaxed text-ink-700 [&_p]:m-0"
              />
              <EditableRichText
                field={item.priceLabel}
                className="mt-auto border-t border-dashed border-ink-200 pt-4 font-mono text-xs text-ink-500 [&_p]:m-0 [&_strong]:font-sans [&_strong]:text-base [&_strong]:font-medium [&_strong]:tracking-[-0.01em] [&_strong]:text-ink"
              />
            </div>
          )}
        />
      </div>
    </section>
  )
}
