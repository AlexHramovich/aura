'use client'

import { EditableText, EditableRichText, EditableLink, read, isSlotInPreview } from '@agntcms/next/client'
import type { EditableSlot } from '@agntcms/next/client'
import { hrefOf, isExternalLink } from '@agntcms/next'
import type { LinkValue } from '@agntcms/next'

interface Props {
  readonly eyebrow: EditableSlot<'text', string>
  readonly headline: EditableSlot<'richText', string>
  readonly lead: EditableSlot<'richText', string>
  readonly primaryCta: EditableSlot<'link', LinkValue>
  readonly secondaryCta: EditableSlot<'link', LinkValue>
}

function DashboardMock() {
  return (
    <div className="relative rounded-[10px] bg-paper p-3.5 text-ink shadow-float">
      <div className="flex gap-1 px-1.5 pb-2.5 pt-1">
        <span className="h-2 w-2 rounded-full bg-ink-200" />
        <span className="h-2 w-2 rounded-full bg-ink-200" />
        <span className="h-2 w-2 rounded-full bg-ink-200" />
      </div>
      <div className="overflow-hidden rounded-md border border-ink-100 bg-white">
        <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3.5">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-500">Orders / min · live</div>
            <div className="mt-0.5 text-sm font-medium">Operations EMEA · 27 May 2026</div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ink py-[3px] pl-2 pr-2.5 text-[11px] font-medium text-paper">
            <span className="h-1.5 w-1.5 rounded-full bg-citron shadow-[0_0_8px_var(--citron)]" />
            LIVE
          </span>
        </div>
        <div className="relative flex items-baseline gap-3 px-4 pb-1 pt-5">
          <div className="text-[56px] font-medium leading-none tracking-[-0.02em]">412</div>
          <div>
            <div className="font-mono text-[11px] text-pulse">▲ 6.2% vs typical</div>
            <div className="mt-0.5 font-mono text-xs text-ink-500">peak today · 11:45 BST</div>
          </div>
        </div>
        <div className="px-3 pb-4 pt-2">
          <svg viewBox="0 0 480 130" preserveAspectRatio="none" className="h-[130px] w-full">
            <defs>
              <linearGradient id="aura-hero-fade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D4F25C" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#D4F25C" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0,100 L40,92 L80,84 L120,88 L160,72 L200,68 L240,52 L280,58 L320,40 L360,32 L400,28 L440,18 L480,8 L480,130 L0,130 Z"
              fill="url(#aura-hero-fade)"
            />
            <polyline
              points="0,100 40,92 80,84 120,88 160,72 200,68 240,52 280,58 320,40 360,32 400,28 440,18 480,8"
              fill="none"
              className="stroke-citron-500"
              strokeWidth={2}
            />
            <polyline
              points="0,110 40,105 80,100 120,96 160,90 200,86 240,80 280,76 320,68 360,64 400,58 440,52 480,46"
              fill="none"
              className="stroke-ink-500"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            <circle cx="480" cy="8" r="6" className="fill-citron/40" />
            <circle cx="480" cy="8" r="3" className="fill-citron stroke-ink" strokeWidth={1} />
          </svg>
        </div>
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="border-b border-ink-100 px-3 py-2 text-left text-[10px] font-medium uppercase tracking-[0.08em] text-ink-500">Source</th>
              <th className="border-b border-ink-100 px-3 py-2 text-left text-[10px] font-medium uppercase tracking-[0.08em] text-ink-500">Status</th>
              <th className="border-b border-ink-100 px-3 py-2 text-right text-[10px] font-medium uppercase tracking-[0.08em] text-ink-500">Rows / min</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            <tr>
              <td className="border-b border-ink-100 px-3 py-2.5">sap_prod</td>
              <td className="border-b border-ink-100 px-3 py-2.5 text-pulse">▲ healthy</td>
              <td className="border-b border-ink-100 px-3 py-2.5 text-right">412</td>
            </tr>
            <tr>
              <td className="border-b border-ink-100 px-3 py-2.5">netsuite_eu</td>
              <td className="border-b border-ink-100 px-3 py-2.5 text-pulse">▲ healthy</td>
              <td className="border-b border-ink-100 px-3 py-2.5 text-right">88</td>
            </tr>
            <tr>
              <td className="px-3 py-2.5">ecb_fx</td>
              <td className="px-3 py-2.5 text-flag">⚑ delayed</td>
              <td className="px-3 py-2.5 text-right">—</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function HeroComponent({ eyebrow, headline, lead, primaryCta, secondaryCta }: Props) {
  const primary = read(primaryCta)
  const secondary = read(secondaryCta)
  const showSecondary = Boolean(hrefOf(secondary)) || isSlotInPreview(secondaryCta)

  return (
    <section className="relative overflow-hidden bg-ink text-paper bg-[radial-gradient(circle,rgba(212,242,92,0.16)_0.8px,transparent_1px)] [background-size:24px_24px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[30%] top-[-10%] h-[80%] w-[70%] bg-[radial-gradient(circle,rgba(212,242,92,0.18),transparent_55%)] blur-[80px]"
      />
      <div className="relative mx-auto max-w-container px-8 pb-24 pt-28">
        <div className="grid items-end gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <EditableText
              field={eyebrow}
              as="span"
              className="text-[11px] font-medium uppercase tracking-[0.12em] text-paper/55"
            />
            <EditableRichText
              field={headline}
              className="mt-6 font-display text-paper [&_h1]:m-0 [&_h1]:font-display [&_h1]:text-[clamp(56px,8vw,96px)] [&_h1]:font-normal [&_h1]:italic [&_h1]:leading-[0.98] [&_h1]:tracking-[-0.02em]"
            />
            <EditableRichText
              field={lead}
              className="mt-6 max-w-[600px] text-xl leading-relaxed text-ink-300 [&_p]:m-0"
            />
            <div className="mt-10 flex flex-wrap gap-3">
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
          <DashboardMock />
        </div>
      </div>
    </section>
  )
}
