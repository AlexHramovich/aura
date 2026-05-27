'use client'

import { EditableText, EditableRichText, EditableList, read } from '@agntcms/next/client'
import type { EditableSlot, SlotItem } from '@agntcms/next/client'
import { schema } from './schema'

type Column = SlotItem<typeof schema.columns.itemSchema>
type Group = SlotItem<typeof schema.groups.itemSchema>

interface Props {
  readonly eyebrow: EditableSlot<'text', string>
  readonly headline: EditableSlot<'richText', string>
  readonly columns: EditableSlot<'list', ReadonlyArray<Column>>
  readonly groups: EditableSlot<'list', ReadonlyArray<Group>>
}

function ValueCell({ value, spotlight }: { value: string; spotlight: boolean }) {
  const base = `border-t border-ink-100 px-6 py-3.5 text-center text-sm tabular-nums ${spotlight ? 'bg-ink-50' : ''}`
  if (value === '✓') {
    return (
      <div className={base}>
        <span className="inline-block h-4 w-4 rounded-full bg-citron text-center text-[11px] font-semibold leading-4 text-ink">✓</span>
      </div>
    )
  }
  if (value === '—' || value === '-' || value === '') {
    return (
      <div className={base}>
        <span className="font-mono text-ink-300">—</span>
      </div>
    )
  }
  return <div className={`${base} text-ink`}>{value}</div>
}

export function CompareTableComponent({ eyebrow, headline, columns, groups }: Props) {
  const cols = read(columns)
  const spotlights = cols.map((c) => Boolean(read(c.spotlight)))

  return (
    <section className="px-8 pt-8 pb-20">
      <div className="mx-auto max-w-container">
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

        <div className="overflow-x-auto overflow-y-hidden rounded-md border border-ink-100">
          <div className="grid min-w-[680px] grid-cols-[1.4fr_1fr_1fr_1fr]">
            {/* Header */}
            <div className="px-6 pb-5 pt-6 text-xs text-ink-500">Feature</div>
            {cols.map((c, i) => (
              <div
                key={i}
                className={`relative px-6 pb-5 pt-6 ${spotlights[i] ? 'bg-ink text-paper' : ''}`}
              >
                <div className={`font-display text-[22px] italic ${spotlights[i] ? 'text-paper' : 'text-ink'}`}>{read(c.name)}</div>
                <div className={`mt-2 text-2xl font-medium leading-tight tracking-[-0.02em] ${spotlights[i] ? 'text-paper' : 'text-ink'}`}>{read(c.price)}</div>
                <div className={`mt-1 text-xs ${spotlights[i] ? 'text-ink-400' : 'text-ink-500'}`}>{read(c.sub)}</div>
                {spotlights[i] && (
                  <span className="absolute right-3 top-2 font-mono text-[9px] tracking-[0.1em] text-citron">MOST CHOSEN</span>
                )}
              </div>
            ))}

            {/* Groups */}
            <EditableList
              field={groups}
              itemSchema={schema.groups.itemSchema}
              className="contents"
              renderItem={(g) => (
                <div className="contents">
                  <div className="col-span-4 border-t border-ink-100 bg-paper-100 px-6 pb-2 pt-6 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-500">
                    <EditableText field={g.name} as="span" />
                  </div>
                  <EditableList
                    field={g.rows}
                    itemSchema={schema.groups.itemSchema.rows.itemSchema}
                    className="contents"
                    renderItem={(r) => (
                      <div className="contents">
                        <div className="border-t border-ink-100 px-6 py-3.5 text-sm text-ink">
                          <EditableText field={r.feature} as="span" />
                        </div>
                        <ValueCell value={read(r.c1)} spotlight={spotlights[0] ?? false} />
                        <ValueCell value={read(r.c2)} spotlight={spotlights[1] ?? false} />
                        <ValueCell value={read(r.c3)} spotlight={spotlights[2] ?? false} />
                      </div>
                    )}
                  />
                </div>
              )}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
