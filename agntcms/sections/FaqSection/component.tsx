'use client'

import { EditableText, EditableRichText, EditableList } from '@agntcms/next/client'
import type { EditableSlot, SlotItem } from '@agntcms/next/client'
import { schema } from './schema'

type FaqItem = SlotItem<typeof schema.items.itemSchema>

interface Props {
  readonly eyebrow: EditableSlot<'text', string>
  readonly headline: EditableSlot<'richText', string>
  readonly intro: EditableSlot<'richText', string>
  readonly items: EditableSlot<'list', ReadonlyArray<FaqItem>>
}

export function FaqSectionComponent({ eyebrow, headline, intro, items }: Props) {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-container px-8">
        <div className="grid grid-cols-1 gap-16 md:grid-cols-[1fr_2fr]">
          <div>
            <EditableText
              field={eyebrow}
              as="span"
              className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-500"
            />
            <EditableRichText
              field={headline}
              className="mt-4 [&_h2]:m-0 [&_h2]:font-display [&_h2]:text-[clamp(28px,3.4vw,44px)] [&_h2]:font-normal [&_h2]:italic [&_h2]:leading-[1.05] [&_h2]:tracking-[-0.01em] [&_h2]:text-ink"
            />
            <EditableRichText
              field={intro}
              className="mt-6 max-w-[320px] text-[15px] leading-relaxed text-ink-700 [&_p]:m-0 [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-2"
            />
          </div>

          <EditableList
            field={items}
            itemSchema={schema.items.itemSchema}
            className="flex flex-col"
            renderItem={(item) => (
              <details className="group border-t border-ink-100 last:border-b last:border-ink-100">
                <summary className="flex cursor-pointer list-none items-center justify-between py-6 font-display text-2xl italic tracking-[-0.01em] text-ink [&::-webkit-details-marker]:hidden">
                  <EditableText field={item.question} as="span" />
                  <span className="ml-4 font-mono text-lg not-italic text-ink-500 transition-transform duration-200 [[open]_&]:rotate-45 [[open]_&]:text-ink">+</span>
                </summary>
                <EditableRichText
                  field={item.answer}
                  className="max-w-[640px] pb-6 text-[15px] leading-relaxed text-ink-700 [&_p]:m-0 [&_a]:text-ink [&_a]:underline"
                />
              </details>
            )}
          />
        </div>
      </div>
    </section>
  )
}
