---
name: agntcms-page-create-brief
user-invocable: false
description: Handles page_create_brief tasks assigned by the framework — reads a free-form brief, picks a coherent sequence of registered sections, builds a populated draft, then calls report_task_done with a preview URL.
---

# agntcms Page Create from Brief

Load the `agntcms-structure` and `agntcms-content-fs` skills before this one. This skill
covers the complete workflow for handling a `page_create_brief` task dispatched by the UI.

---

## How the task arrives

The task arrives as a channel message from the agntcms MCP channel server. Claude Code
delivers it as a user turn in the agent loop via `notifications/claude/channel`.

The message has this exact format:

```
task_assigned
task_id=<uuid>
type=page_create_brief
payload={"slug":"pricing","brief":"A pricing page with three tiers: Starter, Pro, Enterprise. Include a FAQ section and a call to action."}

Carry out the task and then call report_task_done with the task_id above.
```

Parse the values you need:
- `task_id` — the UUID you must pass to `report_task_done` or `report_task_failed`.
- `type` — confirms this is a `page_create_brief` task (verify before proceeding).
- `payload.slug` — the user-chosen URL slug for the new page (e.g. `pricing`, `about/team`).
- `payload.brief` — a free-form natural-language description of the desired page.

---

## Step 1: Validate the inputs

### Empty brief check

If `payload.brief` is absent, empty, or contains only whitespace, you MUST call
`report_task_failed` immediately:

```
report_task_failed(
  task_id = "<task_id>",
  error   = "Brief is empty. Provide a description of the page to create."
)
```

Do not proceed.

### Slug collision check

Check the local filesystem for an existing page at this slug:

1. If `content/pages/<slug>.json` exists → the page is already published. Call
   `report_task_failed`:

   ```
   report_task_failed(
     task_id = "<task_id>",
     error   = "Slug '<slug>' is already published at content/pages/<slug>.json. Choose a different slug or delete the existing page first."
   )
   ```

2. If `content/drafts/<slug>.json` exists → a draft already exists. Call
   `report_task_failed`:

   ```
   report_task_failed(
     task_id = "<task_id>",
     error   = "A draft already exists at content/drafts/<slug>.json. Delete the existing draft or choose a different slug."
   )
   ```

Do not proceed if either check fails.

### Reserved system-page aliases

The canonical editable 404 page slug is `404`; the canonical editable 500 page slug is `500`.
If `payload.slug` is an alias like `error-404`, `not-found`, `_not-found`, `404-page`,
`error-500`, `500-page`, or `server-error`, you MUST call `report_task_failed`:

```
report_task_failed(
  task_id = "<task_id>",
  error   = "Slug '<slug>' is a reserved system-page alias. Edit the canonical '404' or '500' page instead."
)
```

Do not auto-create alias pages for framework errors.

---

## Step 2: Discover registered sections

Open `agntcms/config.ts`. This file contains the list of registered sections — every
`import` of a section definition and every entry in the `sections` array passed to
`createConfig`.

Build your working list of registered section types from the import names and their
`name` values in `defineSection`. For each registered section type you intend to use,
read its `agntcms/sections/<SectionName>/index.ts` (or `schema.ts` if present) to
understand the fields and their types.

Also check for `BRAND.md` in the project root. If it exists, read it to absorb tone,
visual intent, and any naming conventions before writing any content.

---

## Step 3: Plan the section sequence

Call `report_task_progress` to signal that planning has started:

```
report_task_progress(
  task_id = "<task_id>",
  progress = "Reading project sections and brief…"
)
```

Map the brief's intent onto the registered section types. Choose a coherent ordered
sequence that would result in a well-structured page:

- A brief about a product or service almost always benefits from a Hero at the top.
- Feature descriptions → Features or similar content sections.
- Social proof → Testimonials.
- Pricing information → Pricing.
- Frequently asked questions → FAQ.
- Calls to action → CTA or similar sections.
- Site navigation/footer → SiteFooter (if registered as a global section, omit it here —
  globals are rendered by the layout, not added per-page).

### Unknown section types

If the brief explicitly mentions a section type that does NOT appear in `agntcms/config.ts`,
you MUST call `report_task_failed`:

```
report_task_failed(
  task_id = "<task_id>",
  error   = "Brief asks for a section type '<RequestedType>' that is not registered in agntcms/config.ts. Register the section first (see agntcms-section-new) or rephrase the brief using available types: <comma-separated list of registered types>."
)
```

Do not invent or auto-create new section types. This skill is content-only.

If the brief implies a need that no registered type fully covers, use the closest available
type and note the limitation in the progress message. Do not fail for an imprecise match —
only fail when a type is explicitly named and absent.

After deciding on the sequence, call `report_task_progress` with the plan:

```
report_task_progress(
  task_id  = "<task_id>",
  progress = "Plan: Hero, Features, Pricing, FAQ, CTA"
)
```

List the chosen section types in order. This appears in the UI so the user can see your
reasoning before any file is written.

---

## Step 4: Build the draft

### Assign section IDs

For each section in the planned sequence, assign a short stable id using the pattern
`<type-lowercase>-<index>` (e.g. `hero-1`, `features-2`, `pricing-3`). IDs must be unique
within the page.

### Generate section data

For each section, construct a `data` object informed by the brief's content. Follow the
field-type rules from `agntcms-content-fs`:

**`TextField` fields** — plain strings, no markdown. Keep them concise.
- A Hero `title` field: derive from the brief's main subject. Example: `"Pricing that grows with you"`.
- Subheading / subtitle fields: a single clarifying sentence from the brief.

**`RichTextField` fields** — markdown is processed. Follow SEO heading hierarchy:
- The first Hero section's primary heading field gets a `# ` (h1 — one per page only).
- All other section heading fields use `## ` (h2).
- Body/description fields: a short paragraph drawn from the brief. Use `**bold**` to
  highlight key phrases where appropriate.

**`ImageField` fields** — always write `{ "filename": "placeholder.png", "alt": "<descriptive alt derived from brief context>" }`.
Never leave an image field without both `filename` and `alt`.

**`VideoField` fields** — write `{ "url": "" }` as a placeholder. Video URLs require a
real asset; leave them empty so the editor can fill them in.

**`LinkField` fields** — write `{ "type": "internal", "label": "<button label from brief>", "slug": "/" }`.
The user will update the target slug; the label should reflect the brief's intent.

**`BooleanField` fields** — default to `false` unless the brief clearly implies `true`.

**`SelectField` / `ListField` / other field types** — read the section's schema for the
shape and write a minimal placeholder that matches the expected type.

### Write the draft

After generating data for the first section, create the draft file:

```json
{
  "slug": "<slug>",
  "seo": {
    "title": "<page title derived from brief — plain string, aim for ~60 chars>",
    "description": "<meta description derived from brief — plain string, aim for ~155 chars>"
  },
  "sections": [
    { "id": "<id>", "type": "<SectionType>", "data": { ... } }
  ]
}
```

Write the complete JSON to `content/drafts/<slug>.json`. For nested slugs (e.g.
`about/team`) create the subdirectory first and write to
`content/drafts/about/team.json`.

Always write the entire file in one operation — do not append section by section. Build
the full `sections` array in memory, then write once.

After writing the draft, call `report_task_progress` for each section to show progress:

```
report_task_progress(task_id = "<task_id>", progress = "Wrote Hero")
report_task_progress(task_id = "<task_id>", progress = "Wrote Features")
...
```

Send one message per section so the UI shows activity.

If any file-system error occurs during the write (e.g. a directory cannot be created,
the file cannot be written), call `report_task_failed`:

```
report_task_failed(
  task_id = "<task_id>",
  error   = "File system error writing content/drafts/<slug>.json: <error message>"
)
```

---

## Step 5: Return the preview URL

Obtain a preview URL for the new draft by calling the preview issue endpoint:

```
POST http://localhost:3000/api/agntcms/preview/issue
Content-Type: application/json

{"slug": "<slug>"}
```

Example with curl:

```bash
curl -s -X POST http://localhost:3000/api/agntcms/preview/issue \
  -H "Content-Type: application/json" \
  -d '{"slug":"<slug>"}'
```

Response shape:

```json
{"token": "...", "previewUrl": "/api/agntcms/preview/enter?token=..."}
```

Construct the full URL by prepending the base URL:

```
http://localhost:3000<previewUrl>
```

If the Next.js dev server is running on a different port or hostname (check the
environment), use that base URL instead.

On success, call `report_task_done`:

```
report_task_done(
  task_id = "<task_id>",
  result  = { "previewUrl": "http://localhost:3000/api/agntcms/preview/enter?token=<token>" }
)
```

If the preview endpoint call fails, the draft was already written and is safe. Call
`report_task_done` with the fallback direct preview URL pattern so the user is not left
without any link:

```
report_task_done(
  task_id = "<task_id>",
  result  = { "previewUrl": "http://localhost:3000/<slug>?preview=1" }
)
```

Do not call `report_task_failed` solely because the preview endpoint is unavailable — the
draft itself was created successfully and the user can preview it manually.

---

## Error path summary

Every failure MUST call `report_task_failed` with an `error` string. Never leave a task
hanging — if you cannot call `report_task_done`, you must call `report_task_failed`.

| Condition | Error message |
|---|---|
| Brief is empty | `"Brief is empty. Provide a description of the page to create."` |
| Slug collides with published page | `"Slug '<slug>' is already published at content/pages/<slug>.json."` |
| Slug collides with existing draft | `"A draft already exists at content/drafts/<slug>.json."` |
| Brief names a non-existent section type | `"Brief asks for a section type '<X>' that is not registered …"` |
| File-system write error | `"File system error writing content/drafts/<slug>.json: <error>"` |

---

## Complete worked example

Task message received:
```
task_assigned
task_id=xyz-456
type=page_create_brief
payload={"slug":"pricing","brief":"A pricing page with three tiers: Starter, Pro, Enterprise. Include a FAQ section at the bottom."}

Carry out the task and then call report_task_done with the task_id above.
```

Execution:

1. Brief is non-empty. `content/pages/pricing.json` does not exist. `content/drafts/pricing.json`
   does not exist. Proceed.

2. Open `agntcms/config.ts` → registered types: Hero, Features, Pricing, FAQ, CTA,
   SiteFooter (global — skip), SiteHeader (global — skip).
   No `BRAND.md` found.

3. `report_task_progress(task_id="xyz-456", progress="Reading project sections and brief…")`

4. Map brief:
   - "pricing page" → Hero (lead-in) + Pricing (core content) + FAQ
   - No unknown types requested.
   
   `report_task_progress(task_id="xyz-456", progress="Plan: Hero, Pricing, FAQ")`

5. Read schemas:
   - Hero → `{ title: TextField, subtitle: TextField, cta: LinkField }`
   - Pricing → `{ heading: RichTextField, tiers: ListField }`
   - FAQ → `{ heading: RichTextField, items: ListField }`

6. Build sections in memory. Hero example:
   ```json
   {
     "id": "hero-1",
     "type": "Hero",
     "data": {
       "title": "Pricing that grows with you",
       "subtitle": "Three tiers to fit every team. Upgrade or downgrade at any time.",
       "cta": { "type": "internal", "label": "See plans", "slug": "/pricing" }
     }
   }
   ```

7. Write full `content/drafts/pricing.json` in one operation.

8. Send progress messages:
   - `report_task_progress(task_id="xyz-456", progress="Wrote Hero")`
   - `report_task_progress(task_id="xyz-456", progress="Wrote Pricing")`
   - `report_task_progress(task_id="xyz-456", progress="Wrote FAQ")`

9. `POST /api/agntcms/preview/issue` → `{ previewUrl: "/api/agntcms/preview/enter?token=abc" }`

10. `report_task_done(task_id="xyz-456", result={ "previewUrl": "http://localhost:3000/api/agntcms/preview/enter?token=abc" })`

---

## Key rules

1. **Always write to `content/drafts/`**, never to `content/pages/`.
2. **Never create new section types.** Only use types already registered in `agntcms/config.ts`.
3. **Always call `report_task_done` or `report_task_failed`.** Never leave a task hanging.
4. **Read every section's schema before writing data** — do not guess field names or types.
5. **One `#` (h1) per page.** Only the Hero's primary heading gets `# `; all others use `## `.
6. **Image fields always need both `filename` and `alt`.** Use `placeholder.png` for new pages.
7. **Skip global sections** (SiteHeader, SiteFooter, AnnouncementBar) — they are rendered by
   the layout, not added to individual pages.
8. **Send `report_task_progress` before planning, after planning, and after each section write.**
   The UI uses these to show activity during the operation.
9. **Do not publish** after writing the draft — the user publishes from the admin UI.
10. **Never read image files** (png, jpg, jpeg, gif, webp, svg). Image values are `ImageValue`
    objects — write them as plain JSON, never open the actual image files.
11. **`seo` is mandatory.** The draft must always include `seo.title` (aim for ~60 chars, plain string)
    and `seo.description` (aim for ~155 chars, plain string). Both must be non-empty. The template
    already shows this in the Step 4 JSON shape — do not omit them, even for stub pages.
    `seo.title` is the literal `<title>` element — include the brand name if you want it
    in the tab/search result, omit it if the title already implies the page identity.
