'use client'

import { EditableText, EditableRichText, EditableLink, read, isSlotInPreview } from '@agntcms/next/client'
import type { EditableSlot } from '@agntcms/next/client'
import { hrefOf, isExternalLink } from '@agntcms/next'
import type { LinkValue } from '@agntcms/next'

interface Props {
  readonly eyebrow: EditableSlot<'text', string>
  readonly headline: EditableSlot<'richText', string>
  readonly body: EditableSlot<'richText', string>
  readonly primaryCta: EditableSlot<'link', LinkValue>
  readonly secondaryCta: EditableSlot<'link', LinkValue>
}

export function CtaBannerComponent({ eyebrow, headline, body, primaryCta, secondaryCta }: Props) {
  const primary = read(primaryCta)
  const secondary = read(secondaryCta)
  const showSecondary = Boolean(hrefOf(secondary)) || isSlotInPreview(secondaryCta)

  return (
    <section className="px-8 py-32">
      <div className="relative mx-auto max-w-container overflow-hidden rounded-[10px] bg-ink px-8 py-20 text-paper bg-[radial-gradient(circle,rgba(212,242,92,0.12)_0.8px,transparent_1px)] [background-size:24px_24px] md:px-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[-20%] left-1/2 bg-[radial-gradient(circle,rgba(212,242,92,0.25),transparent_55%)] blur-[80px]"
        />
        <div className="relative">
          <EditableText
            field={eyebrow}
            as="span"
            className="text-[11px] font-medium uppercase tracking-[0.12em] text-paper/55"
          />
          <EditableRichText
            field={headline}
            className="mt-4 [&_h2]:m-0 [&_h2]:font-display [&_h2]:text-[clamp(36px,5vw,60px)] [&_h2]:font-normal [&_h2]:italic [&_h2]:leading-[1.04] [&_h2]:tracking-[-0.015em] [&_h2]:text-paper"
          />
          <EditableRichText
            field={body}
            className="mt-5 max-w-[560px] text-lg leading-relaxed text-ink-300 [&_p]:m-0"
          />
          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href={hrefOf(primary) || '#'}
              target={isExternalLink(primary) ? '_blank' : undefined}
              rel={isExternalLink(primary) ? 'noreferrer' : undefined}
            >
              <EditableLink
                field={primaryCta}
                className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-citron px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-citron-500"
              />
            </a>
            {showSecondary && (
              <a
                href={hrefOf(secondary) || '#'}
                target={isExternalLink(secondary) ? '_blank' : undefined}
                rel={isExternalLink(secondary) ? 'noreferrer' : undefined}
              >
                <EditableLink
                  field={secondaryCta}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-paper px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-white"
                />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
