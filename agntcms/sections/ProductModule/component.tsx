'use client'

import { EditableText, EditableRichText, EditableList, EditableLink, read, isSlotInPreview } from '@agntcms/next/client'
import type { EditableSlot, SlotItem } from '@agntcms/next/client'
import { hrefOf, isExternalLink } from '@agntcms/next'
import type { LinkValue } from '@agntcms/next'
import { schema } from './schema'

type Bullet = SlotItem<typeof schema.bullets.itemSchema>

interface Props {
  readonly eyebrow: EditableSlot<'text', string>
  readonly headline: EditableSlot<'richText', string>
  readonly body: EditableSlot<'richText', string>
  readonly bullets: EditableSlot<'list', ReadonlyArray<Bullet>>
  readonly cta: EditableSlot<'link', LinkValue>
  readonly visual: EditableSlot<'select', string>
  readonly imageSide: EditableSlot<'select', string>
}

function VisualFrame({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <div
      className={`relative overflow-hidden rounded-[10px] border p-5 shadow-lift ${
        dark ? 'border-ink-800 bg-ink text-paper' : 'border-ink-100 bg-white'
      }`}
    >
      {children}
    </div>
  )
}

function Spark({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 200 36" preserveAspectRatio="none" className="mt-2 h-9 w-full">
      <polyline
        points="0,24 20,22 40,26 60,20 80,18 100,20 120,16 140,18 160,12 180,14 200,8"
        fill="none"
        className={className}
        strokeWidth={1.4}
      />
    </svg>
  )
}

function MonitorVisual() {
  return (
    <VisualFrame>
      <div className="grid grid-cols-2 gap-3">
        <div className="relative col-span-2 overflow-hidden rounded-md bg-ink p-4 text-paper">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[-20%] top-[-20%] h-[200%] w-[60%] bg-[radial-gradient(circle,rgba(212,242,92,0.35),transparent_60%)] blur-[40px]"
          />
          <div className="relative flex items-start justify-between">
            <div>
              <div className="text-[10px] font-medium uppercase tracking-[0.12em] text-paper/55">Orders / min · EMEA</div>
              <div className="mt-2.5 text-[56px] font-medium leading-none tracking-[-0.02em]">412</div>
              <div className="font-mono text-[11px] text-citron">▲ 6.2% vs 4-week median</div>
            </div>
            <span className="relative inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-paper">
              <span className="h-1.5 w-1.5 rounded-full bg-citron shadow-[0_0_8px_var(--citron)]" />
              Live
            </span>
          </div>
          <div className="relative mt-3 text-xs text-ink-400">Peak today 11:45 BST · trailing 30-day high since 02 May</div>
        </div>
        <div className="rounded-md border border-ink-100 p-3.5">
          <div className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-500">Cash position · GBP</div>
          <div className="mt-2 text-[30px] font-medium leading-none tracking-[-0.02em]">£42.8M</div>
          <div className="mt-1.5 font-mono text-[11px] text-pulse">▲ £1.2M overnight</div>
          <Spark className="stroke-ink" />
        </div>
        <div className="rounded-md border border-ink-100 p-3.5">
          <div className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-500">Stockout risk · DC</div>
          <div className="mt-2 text-[30px] font-medium leading-none tracking-[-0.02em]">3 SKUs</div>
          <div className="mt-1.5 font-mono text-[11px] text-halt">▼ 11 vs yesterday</div>
          <Spark className="stroke-ink" />
        </div>
        <div className="rounded-md border border-ink-100 p-3.5">
          <div className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-500">Settlement queue</div>
          <div className="mt-2 text-[30px] font-medium leading-none tracking-[-0.02em]">128</div>
          <div className="mt-1.5 font-mono text-[11px] text-ink-500">— flat vs Tue 14:00</div>
          <Spark className="stroke-ink" />
        </div>
        <div className="rounded-md border border-ink-100 p-3.5">
          <div className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-500">FX EUR · GBP</div>
          <div className="mt-2 text-[30px] font-medium leading-none tracking-[-0.02em]">0.8412</div>
          <div className="mt-1.5 font-mono text-[11px] text-pulse">▲ 0.0008 since open</div>
          <Spark className="stroke-ink" />
        </div>
      </div>
    </VisualFrame>
  )
}

function ConnectVisual() {
  const sources = ['SAP S/4HANA', 'Oracle Fusion', 'NetSuite EU', 'Kafka · orders', 'Bloomberg B-Pipe', 'ECB FX feed']
  const destinations: Array<[string, string]> = [
    ['Pulse dashboard', 'live'],
    ['Slack #ops-alerts', 'webhook'],
    ['Snowflake · marts', 'reverse-etl'],
    ['Looker · model', 'push'],
    ['PagerDuty', 'on-call'],
    ['CSV · daily 06:00', 'sftp'],
  ]
  return (
    <VisualFrame>
      <div className="grid grid-cols-3 items-center gap-x-0 gap-y-7">
        <div className="mb-4 border-b border-dashed border-ink-200 pb-2 text-center font-mono text-[10px] uppercase tracking-[0.1em] text-ink-500">Sources</div>
        <div className="mb-4 border-b border-dashed border-ink-200 pb-2 text-center font-mono text-[10px] uppercase tracking-[0.1em] text-ink-500">Aura</div>
        <div className="mb-4 border-b border-dashed border-ink-200 pb-2 text-center font-mono text-[10px] uppercase tracking-[0.1em] text-ink-500">Destinations</div>

        <div className="space-y-2">
          {sources.map((s, i) => (
            <div key={s} className="flex items-center justify-between rounded border border-ink-100 bg-paper px-3 py-2.5 font-mono text-xs">
              {s}
              <span className={`h-1.5 w-1.5 rounded-full ${i === 5 ? 'bg-flag' : 'bg-pulse'}`} />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center">
          <div className="relative flex h-[120px] w-[120px] flex-col items-center justify-center rounded-full bg-ink font-display text-xl italic text-paper">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[-16px] -z-10 rounded-full bg-[radial-gradient(circle,rgba(212,242,92,0.45),transparent_60%)] blur-[20px]"
            />
            aura
            <small className="mt-1 font-mono text-[10px] uppercase not-italic tracking-[0.12em] text-ink-400">signals</small>
          </div>
        </div>

        <div className="space-y-2">
          {destinations.map(([name, meta]) => (
            <div key={name} className="flex items-center justify-between rounded border border-dashed border-ink-200 px-3 py-2.5 text-xs text-ink-700">
              {name}
              <span className="font-mono text-ink-500">{meta}</span>
            </div>
          ))}
        </div>
      </div>
    </VisualFrame>
  )
}

function ForecastVisual() {
  return (
    <VisualFrame>
      <div className="-mx-5 -mt-5 mb-4 flex items-center gap-2 border-b border-ink-100 px-3 py-2">
        <span className="rounded bg-ink px-2.5 py-1 font-mono text-[11px] text-paper">Canvas</span>
        <span className="rounded px-2.5 py-1 font-mono text-[11px] text-ink-700">Backtest</span>
        <span className="rounded px-2.5 py-1 font-mono text-[11px] text-ink-700">Schedule</span>
        <span className="rounded px-2.5 py-1 font-mono text-[11px] text-ink-700">Publish</span>
        <span className="ml-auto font-mono text-[11px] text-ink-500">demand_emea_v14 · 02:14 BST</span>
      </div>
      <div className="relative h-[280px] overflow-hidden rounded-md bg-paper bg-[radial-gradient(circle,rgba(14,16,20,0.08)_0.8px,transparent_1px)] [background-size:16px_16px]">
        <svg className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 560 280">
          <path d="M124 44 C 140 44, 144 82, 156 82" className="stroke-ink-500" strokeWidth={1} fill="none" />
          <path d="M124 132 C 140 132, 144 92, 156 92" className="stroke-ink-500" strokeWidth={1} fill="none" />
          <path d="M124 132 C 140 132, 144 178, 156 178" className="stroke-ink-500" strokeWidth={1} fill="none" />
          <path d="M124 220 C 140 220, 144 188, 156 188" className="stroke-ink-500" strokeWidth={1} fill="none" />
          <path d="M272 82 C 290 82, 294 128, 304 128" className="stroke-ink-500" strokeWidth={1} fill="none" />
          <path d="M272 178 C 290 178, 294 138, 304 138" className="stroke-ink-500" strokeWidth={1} fill="none" />
          <path d="M420 132 C 426 132, 428 132, 432 132" className="stroke-citron" strokeWidth={1.6} fill="none" />
        </svg>
        {[
          { l: 8, t: 24, ttl: 'Orders · 18mo', sub: 'source · sap_prod' },
          { l: 8, t: 112, ttl: 'Promotions', sub: 'source · marketing_db' },
          { l: 8, t: 200, ttl: 'FX EUR/GBP', sub: 'source · ecb_fx' },
          { l: 156, t: 64, ttl: 'Feature join', sub: 'window 14d · lag 3' },
          { l: 156, t: 160, ttl: 'Seasonality', sub: 'fourier · k=8' },
          { l: 304, t: 112, ttl: 'Gradient boost', sub: 'lightgbm · d=6' },
        ].map((n) => (
          <div
            key={n.ttl}
            className="absolute flex max-w-[116px] flex-col gap-0.5 rounded-md border border-ink-200 bg-white px-2.5 py-2 text-[11px] shadow-lift"
            style={{ left: n.l, top: n.t }}
          >
            <span className="font-medium text-ink">{n.ttl}</span>
            <span className="font-mono text-[10px] text-ink-500">{n.sub}</span>
          </div>
        ))}
        <div
          className="absolute flex max-w-[116px] flex-col gap-0.5 rounded-md border border-ink bg-ink px-2.5 py-2 text-[11px]"
          style={{ left: 432, top: 112 }}
        >
          <span className="font-medium text-paper">demand_emea</span>
          <span className="font-mono text-[10px] text-ink-400">signal · live</span>
        </div>
      </div>
    </VisualFrame>
  )
}

function ModuleVisual({ kind }: { kind: string }) {
  if (kind === 'connect') return <ConnectVisual />
  if (kind === 'forecast') return <ForecastVisual />
  return <MonitorVisual />
}

export function ProductModuleComponent({ eyebrow, headline, body, bullets, cta, visual, imageSide }: Props) {
  const ctaValue = read(cta)
  const showCta = Boolean(hrefOf(ctaValue)) || isSlotInPreview(cta)
  const visualFirst = read(imageSide) === 'left'

  return (
    <section className="border-t border-ink-100">
      <div className="mx-auto grid max-w-container items-center gap-12 px-8 py-24 lg:grid-cols-2 lg:gap-20">
        <div className={visualFirst ? 'lg:order-2' : 'lg:order-1'}>
          <EditableText
            field={eyebrow}
            as="span"
            className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-500"
          />
          <EditableRichText
            field={headline}
            className="mb-6 mt-4 [&_h2]:m-0 [&_h2]:font-display [&_h2]:text-[clamp(34px,4.4vw,52px)] [&_h2]:font-normal [&_h2]:italic [&_h2]:leading-[1.02] [&_h2]:tracking-[-0.015em] [&_h2]:text-ink"
          />
          <EditableRichText
            field={body}
            className="max-w-[480px] text-[17px] leading-relaxed text-ink-700 [&_p]:m-0"
          />
          <EditableList
            field={bullets}
            itemSchema={schema.bullets.itemSchema}
            className="mb-8 mt-8 border-b border-dashed border-ink-200"
            renderItem={(item) => (
              <div className="grid grid-cols-[80px_1fr] items-baseline gap-6 border-t border-dashed border-ink-200 py-4 text-sm text-ink-700">
                <EditableText
                  field={item.label}
                  as="span"
                  className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-500"
                />
                <EditableRichText
                  field={item.text}
                  className="[&_p]:m-0 [&_strong]:font-medium [&_strong]:text-ink"
                />
              </div>
            )}
          />
          {showCta && (
            <a
              href={hrefOf(ctaValue) || '#'}
              target={isExternalLink(ctaValue) ? '_blank' : undefined}
              rel={isExternalLink(ctaValue) ? 'noreferrer' : undefined}
            >
              <EditableLink
                field={cta}
                className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-ink-200 px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-ink-50"
              />
            </a>
          )}
        </div>

        <div className={visualFirst ? 'lg:order-1' : 'lg:order-2'}>
          <ModuleVisual kind={read(visual)} />
        </div>
      </div>
    </section>
  )
}
