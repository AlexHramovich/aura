'use client'

import { EditableText, EditableList, read } from '@agntcms/next/client'
import type { EditableSlot, SlotItem } from '@agntcms/next/client'
import { schema } from './schema'

type Logo = SlotItem<typeof schema.logos.itemSchema>

interface Props {
  readonly label: EditableSlot<'text', string>
  readonly meta: EditableSlot<'text', string>
  readonly layout: EditableSlot<'select', string>
  readonly logos: EditableSlot<'list', ReadonlyArray<Logo>>
}

const STYLE_CLASS: Record<string, string> = {
  serif: 'font-display italic',
  sans: 'font-sans font-semibold tracking-[-0.02em]',
  mono: 'font-mono tracking-[0.05em]',
}

export function LogoStripComponent({ label, meta, layout, logos }: Props) {
  const isWall = read(layout) === 'wall'

  if (isWall) {
    return (
      <section className="mx-auto max-w-container px-8 pb-8 pt-16">
        <div className="mb-8 flex items-center gap-6 border-y border-ink-100 py-6">
          <EditableText
            field={label}
            as="span"
            className="whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.12em] text-ink-500"
          />
          <span className="h-px flex-1 bg-ink-100" />
          <EditableText field={meta} as="span" className="whitespace-nowrap font-mono text-xs text-ink-500" />
        </div>
        <EditableList
          field={logos}
          itemSchema={schema.logos.itemSchema}
          className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-ink-100 bg-ink-100 sm:grid-cols-3 md:grid-cols-4"
          renderItem={(item) => (
            <div className="flex min-h-[110px] items-center justify-center bg-paper px-6 py-9">
              <EditableText
                field={item.name}
                as="span"
                className={`text-[26px] text-ink-700 opacity-85 ${STYLE_CLASS[read(item.style)] ?? STYLE_CLASS.serif}`}
              />
            </div>
          )}
        />
      </section>
    )
  }

  return (
    <section className="border-y border-ink-100 bg-paper py-16">
      <div className="mx-auto flex max-w-container flex-wrap items-center gap-x-8 gap-y-4 px-8">
        <EditableText
          field={label}
          as="span"
          className="whitespace-nowrap text-xs uppercase tracking-[0.1em] text-ink-600"
        />
        <EditableList
          field={logos}
          itemSchema={schema.logos.itemSchema}
          className="flex flex-1 flex-wrap items-center justify-between gap-x-8 gap-y-4"
          renderItem={(item) => (
            <EditableText
              field={item.name}
              as="span"
              className={`text-[22px] text-ink-700 opacity-70 ${STYLE_CLASS[read(item.style)] ?? STYLE_CLASS.serif}`}
            />
          )}
        />
      </div>
    </section>
  )
}
