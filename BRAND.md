# Aura Labs — Brand Guide

Design source: `design/aura/`

Before any design, styling, copy, or layout work, read
`design/aura/README.md` end-to-end and follow it. That file is the
authoritative guide for how to consume this bundle — it tells you to read
the chat transcripts first (`design/aura/chats/`), then the primary design
file under `design/aura/project/` (`index.html`), then to follow its
imports (`styles.css` → `colors_and_type.css`, `site.css`).

Voice and visual intent (from the bundle): sentence-case copy, concrete
numbers over adjectives, hairline borders, dotted-grid dark sections, a
single citron accent per screen (never let it compete with the data), and
Instrument Serif italic display headings over Geist body text. Fixed 1240px
design width.

Three agntcms-specific rules the bundle's README cannot know about:

1. Copy and block ordering for every page and section come from the
   bundle's HTML mocks (`design/aura/project/index.html`, `product.html`,
   `customers.html`, `pricing.html`). Lift verbatim. Do not invent
   placeholder text. The mocks are the content source — there is no
   separate content folder.

2. Every visible block in the mocks becomes a registered agntcms section
   under `agntcms/sections/<Name>/` with two-line registration in
   `agntcms/config.ts`. Page content goes into
   `content/pages/<slug>.json` and globals into `content/globals/*.json`
   as section data — never inline a layout into a page component. If a
   block has no matching section type, stop and run `/agntcms-section-new`.

3. Tokens from `design/aura/project/colors_and_type.css` live in
   `styles/theme.css` verbatim (no rounding, no renaming) and are consumed
   via Tailwind utility classes through the `@theme` block (e.g. `bg-ink`,
   `text-citron`, `font-display`, `border-ink-100`). Fonts (Geist, Geist
   Mono, Instrument Serif) load via `next/font` in `app/layout.tsx`.
   Running `grep -rE '#[0-9a-fA-F]{3,6}' styles/ agntcms/` should match
   only token definition lines or SVG markup.

Frozen zone is off-limits throughout (see `CLAUDE.md`).
