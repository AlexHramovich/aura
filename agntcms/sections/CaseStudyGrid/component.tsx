'use client'

import { EditableText, EditableRichText, EditableList, EditableLink, read, isSlotInPreview } from '@agntcms/next/client'
import type { EditableSlot, SlotItem } from '@agntcms/next/client'
import { hrefOf, isExternalLink } from '@agntcms/next'
import { schema } from './schema'

type CaseItem = SlotItem<typeof schema.cases.itemSchema>

interface Props {
  readonly eyebrow: EditableSlot<'text', string>
  readonly headline: EditableSlot<'richText', string>
  readonly lead: EditableSlot<'richText', string>
  readonly cases: EditableSlot<'list', ReadonlyArray<CaseItem>>
}

export function CaseStudyGridComponent({ eyebrow, headline, lead, cases }: Props) {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-container px-8">
        <div className="mb-12 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <EditableText
              field={eyebrow}
              as="span"
              className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-500"
            />
            <EditableRichText
              field={headline}
              className="mt-4 [&_h2]:m-0 [&_h2]:font-display [&_h2]:text-[clamp(36px,5vw,60px)] [&_h2]:font-normal [&_h2]:italic [&_h2]:leading-[1.04] [&_h2]:tracking-[-0.015em] [&_h2]:text-ink"
            />
          </div>
          <EditableRichText field={lead} className="max-w-[380px] text-lg leading-relaxed text-ink-700 [&_p]:m-0" />
        </div>

        <EditableList
          field={cases}
          itemSchema={schema.cases.itemSchema}
          className="grid grid-cols-1 gap-6 md:grid-cols-2"
          renderItem={(item) => {
            const featured = Boolean(read(item.featured))
            const link = read(item.link)
            const showLink = Boolean(hrefOf(link)) || isSlotInPreview(item.link)
            return (
              <article
                className={
                  featured
                    ? 'flex flex-col gap-4 rounded-md border border-ink bg-ink p-12 text-paper md:col-span-2'
                    : 'flex h-full min-h-[360px] flex-col gap-4 rounded-md border border-ink-100 bg-paper p-8 transition-colors hover:border-ink-200'
                }
              >
                <EditableText
                  field={item.industry}
                  as="span"
                  className={`font-mono text-[11px] uppercase tracking-[0.1em] ${featured ? 'text-paper/55' : 'text-ink-500'}`}
                />
                <EditableRichText
                  field={item.title}
                  className={
                    featured
                      ? 'max-w-[720px] [&_h3]:m-0 [&_h3]:font-display [&_h3]:text-[clamp(30px,3.4vw,44px)] [&_h3]:font-normal [&_h3]:italic [&_h3]:leading-[1.05] [&_h3]:tracking-[-0.01em] [&_h3]:text-paper'
                      : '[&_h3]:m-0 [&_h3]:font-display [&_h3]:text-[32px] [&_h3]:font-normal [&_h3]:italic [&_h3]:leading-[1.05] [&_h3]:tracking-[-0.01em] [&_h3]:text-ink'
                  }
                />
                <EditableRichText
                  field={item.body}
                  className={
                    featured
                      ? 'max-w-[720px] text-[17px] leading-relaxed text-ink-300 [&_p]:m-0'
                      : 'text-[15px] leading-relaxed text-ink-700 [&_p]:m-0'
                  }
                />
                <EditableList
                  field={item.stats}
                  itemSchema={schema.cases.itemSchema.stats.itemSchema}
                  className={`mt-auto flex flex-wrap gap-x-12 gap-y-4 border-t border-dashed pt-6 ${featured ? 'border-ink-800' : 'border-ink-200'}`}
                  renderItem={(stat) => (
                    <div className="flex flex-col gap-1">
                      <EditableText
                        field={stat.value}
                        as="span"
                        className={
                          featured
                            ? 'font-display text-[44px] italic leading-none text-paper'
                            : 'text-[28px] font-medium leading-none tracking-[-0.02em] text-ink'
                        }
                      />
                      <EditableText
                        field={stat.label}
                        as="span"
                        className={`text-[11px] ${featured ? 'text-ink-400' : 'text-ink-600'}`}
                      />
                    </div>
                  )}
                />
                {showLink && (
                  <a
                    href={hrefOf(link) || '#'}
                    target={isExternalLink(link) ? '_blank' : undefined}
                    rel={isExternalLink(link) ? 'noreferrer' : undefined}
                    className="mt-2"
                  >
                    <EditableLink
                      field={item.link}
                      className={`inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs transition-colors ${featured ? 'text-citron hover:text-citron-300' : 'text-ink hover:text-ink-600'}`}
                    />
                  </a>
                )}
              </article>
            )
          }}
        />
      </div>
    </section>
  )
}
