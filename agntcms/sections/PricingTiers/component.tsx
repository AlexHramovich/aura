'use client'

import { useState } from 'react'
import { EditableText, EditableRichText, EditableList, EditableLink, read, isSlotInPreview } from '@agntcms/next/client'
import type { EditableSlot, SlotItem } from '@agntcms/next/client'
import { hrefOf, isExternalLink } from '@agntcms/next'
import { schema } from './schema'

type Tier = SlotItem<typeof schema.tiers.itemSchema>

interface Props {
  readonly eyebrow: EditableSlot<'text', string>
  readonly headline: EditableSlot<'richText', string>
  readonly saveNote: EditableSlot<'text', string>
  readonly tiers: EditableSlot<'list', ReadonlyArray<Tier>>
}

export function PricingTiersComponent({ eyebrow, headline, saveNote, tiers }: Props) {
  const [mode, setMode] = useState<'annual' | 'monthly'>('annual')

  return (
    <section className="px-8 pb-24 pt-20">
      <div className="mx-auto max-w-container">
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
          <div className="flex items-center gap-4">
            <div className="inline-flex rounded-full border border-ink-100 bg-ink-50 p-1">
              <button
                type="button"
                onClick={() => setMode('annual')}
                className={`cursor-pointer rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${
                  mode === 'annual' ? 'bg-ink text-paper' : 'text-ink-700 hover:text-ink'
                }`}
              >
                Annual
              </button>
              <button
                type="button"
                onClick={() => setMode('monthly')}
                className={`cursor-pointer rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${
                  mode === 'monthly' ? 'bg-ink text-paper' : 'text-ink-700 hover:text-ink'
                }`}
              >
                Monthly
              </button>
            </div>
            <EditableText field={saveNote} as="span" className="font-mono text-xs text-ink-500" />
          </div>
        </div>

        <EditableList
          field={tiers}
          itemSchema={schema.tiers.itemSchema}
          className="grid grid-cols-1 gap-4 md:grid-cols-3"
          renderItem={(item) => {
            const featured = Boolean(read(item.featured))
            const cta = read(item.cta)
            const showCta = Boolean(hrefOf(cta)) || isSlotInPreview(item.cta)
            return (
              <div
                className={
                  featured
                    ? 'flex min-h-[480px] flex-col gap-4 rounded-md border border-ink bg-ink p-8 text-paper'
                    : 'flex min-h-[480px] flex-col gap-4 rounded-md border border-ink-100 bg-paper p-8'
                }
              >
                <EditableText
                  field={item.eyebrow}
                  as="span"
                  className={`text-[11px] font-medium uppercase tracking-[0.12em] ${featured ? 'text-citron' : 'text-ink-500'}`}
                />
                <EditableRichText
                  field={item.name}
                  className={`[&_p]:m-0 [&_p]:font-display [&_p]:text-[32px] [&_p]:italic [&_p]:leading-none ${featured ? '[&_p]:text-paper' : '[&_p]:text-ink'}`}
                />
                <EditableRichText
                  field={item.description}
                  className={`text-[15px] leading-relaxed [&_p]:m-0 ${featured ? 'text-ink-300' : 'text-ink-700'}`}
                />
                <div className="flex items-baseline gap-2">
                  {mode === 'annual' ? (
                    <EditableText
                      field={item.priceAnnual}
                      as="span"
                      className={`text-[44px] font-medium leading-none tracking-[-0.02em] ${featured ? 'text-paper' : 'text-ink'}`}
                    />
                  ) : (
                    <EditableText
                      field={item.priceMonthly}
                      as="span"
                      className={`text-[44px] font-medium leading-none tracking-[-0.02em] ${featured ? 'text-paper' : 'text-ink'}`}
                    />
                  )}
                  <EditableText
                    field={item.priceSub}
                    as="span"
                    className={`text-[13px] ${featured ? 'text-ink-400' : 'text-ink-600'}`}
                  />
                </div>
                <EditableList
                  field={item.features}
                  itemSchema={schema.tiers.itemSchema.features.itemSchema}
                  className="flex flex-1 flex-col gap-2.5"
                  renderItem={(feature) => (
                    <div className="flex items-start gap-2.5 text-sm leading-snug">
                      <span className={`mt-[7px] h-[5px] w-[5px] shrink-0 rounded-full ${featured ? 'bg-citron' : 'bg-ink-700'}`} />
                      <EditableText field={feature.text} as="span" className={featured ? 'text-ink-300' : 'text-ink-800'} />
                    </div>
                  )}
                />
                {showCta && (
                  <a
                    href={hrefOf(cta) || '#'}
                    target={isExternalLink(cta) ? '_blank' : undefined}
                    rel={isExternalLink(cta) ? 'noreferrer' : undefined}
                    className="mt-2"
                  >
                    <EditableLink
                      field={item.cta}
                      className={
                        featured
                          ? 'inline-flex w-full cursor-pointer items-center justify-center rounded-md bg-citron px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-citron-500'
                          : 'inline-flex w-full cursor-pointer items-center justify-center rounded-md border border-ink-200 px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-ink-50'
                      }
                    />
                  </a>
                )}
              </div>
            )
          }}
        />
      </div>
    </section>
  )
}
