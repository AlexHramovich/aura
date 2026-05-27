---
name: agntcms-page-edit
user-invocable: true
description: Handles page_edit tasks assigned by the framework — applies free-form user instructions across every section of a page draft, then calls report_task_done.
---

# agntcms Page Edit

Load the `agntcms-structure` and `agntcms-content-fs` skills before this one. This skill
covers the complete workflow for handling a `page_edit` task dispatched by the UI.

---

## How the task arrives

The task arrives as a channel message from the agntcms MCP channel server. Claude Code
delivers it as a user turn in the agent loop via `notifications/claude/channel`.

The message has this exact format:

```
task_assigned
task_id=<uuid>
type=page_edit
payload={"pageSlug":"home","instructions":"Tighten the copy across the whole page, brand voice: confident and minimal"}

Carry out the task and then call report_task_done with the task_id above.
```

Parse the values you need:
- `task_id` — the UUID you must pass to `report_task_done`.
- `type` — confirms this is a `page_edit` task (verify before proceeding).
- `payload.pageSlug` — which page to operate on.
- `payload.instructions` — free-form editorial instructions from the user, applying to
  the entire page.

---

## Step 1: Read the authoritative content file

Follow the draft-first rule from `agntcms-content-fs`:

1. Check whether `content/drafts/<pageSlug>.json` exists.
   - If it exists: read it — it is the working copy.
   - If it does not exist: read `content/pages/<pageSlug>.json`.

If neither file exists, the page is unknown. Jump straight to the error path.

---

## Step 2: Read every section's schema

For each section in the `sections` array, open
`agntcms/sections/<type>/index.ts` to understand its fields before editing it.

Read all schemas before making any edits — you need a complete picture of the page before
you begin, so that consistent brand voice or structural guidance can be applied uniformly.

If a section's schema file cannot be read, skip that section's data edits (leave its `data`
unchanged) and include a note in the result message.

---

## Step 3: Apply the instructions across all sections

Walk the sections array in order. For each section, apply the instructions to the fields in
its `data` object according to their declared types.

### What you MAY edit

- **`TextField` and `RichTextField` field values** — edit to reflect the instructions.
- **`seo.title` and `seo.description`** — you MAY edit these if the instructions clearly
  pertain to them (e.g. "update the SEO description to match the new brand voice", "write a
  meta description"). Do not edit SEO fields speculatively — only touch them when the
  instructions are unambiguous about it.

### What you MUST NOT edit

- **Section `id` values** — these are stable identifiers, never change them.
- **Section `type` values** — this skill edits content only; it never changes types.
- **Section order** — the `sections` array order is preserved exactly as-is.
- **`ImageField` field values** — leave the `ImageValue` object unchanged.
  Visual changes require the admin UI or a dedicated image-edit action.
- **`ReferenceField` field values** — leave unchanged unless the instructions explicitly name a
  new literal value.
- **The page `slug`** — the slug is structural, not editorial.
- **`content/pages/<pageSlug>.json`** — always write to `drafts/`, never `pages/`.

### Scope limitation: structural changes

This skill does not add, remove, or reorder sections. If the user's instructions require
structural changes (e.g. "add a CTA section at the bottom", "remove the hero", "move the
pricing section up"), do your best on the copy edits and include a clear limitation note in
the result message:

```
"Note: structural changes (add/remove/reorder sections) are not part of this edit; use
the admin UI section controls for those operations."
```

Structural changes are explicitly out of scope because they require different runtime
operations and the user must review them separately.

### Keeping the diff reviewable

This is the broadest surface in the skills set. Be careful:
- Apply instructions faithfully but do not over-expand. If the instruction says "tighten",
  make things shorter — do not add new content.
- Work field by field within each section's schema. Do not invent new fields.
- Keep the total diff at a size the user can inspect in the admin UI before publishing.
- Heading hierarchy from `agntcms-content-fs` applies to every text field. A `# ` heading
  must remain `# `; do not change heading levels unless the instructions explicitly ask for it.

---

## Step 4: Write the updated draft

Build the updated page JSON:
- The `slug` field is preserved exactly.
- The `seo` object is preserved unless instructions pertained to it (see step 3).
- The `sections` array keeps the same entries in the same order. Only `data` objects change.
  `id` and `type` on each section are identical to what you read.

Write the result to `content/drafts/<pageSlug>.json`. Always write to `drafts/`, never
directly to `content/pages/<pageSlug>.json`.

---

## Step 5: Report completion

Call the `report_task_done` MCP tool:

```
report_task_done(
  task_id = "<the task_id from the original message>",
  result  = "Edited page home: tightened copy in Hero, TextBlock, CTA (3 sections)"
)
```

The result string is human-readable and appears in the UI. Include:
- The page slug.
- A brief summary of which sections were edited.
- Any limitations encountered (skipped sections, structural changes requested but not applied).

After calling `report_task_done`, do NOT publish the draft. The user publishes from the
admin UI when they are satisfied with the result.

---

## Error path

If anything prevents completion, you MUST still call `report_task_done`. The task must not
be left hanging.

Use an error description as the result:

```
report_task_done(
  task_id = "<task_id>",
  result  = "Error: page 'home' not found in content/pages/ or content/drafts/"
)
```

Do not leave files in a partially modified state. If you wrote a partial draft before the
error occurred, leave it as-is — it is safe for the user to inspect or discard.

Partial success (some sections edited, one skipped due to missing schema) is reported as a
success with a limitation note, not as an error — the user gets a useful partial result.

Common error cases and their messages:
- Page file not found: `"Error: page '<pageSlug>' not found in content/pages/ or content/drafts/"`
- Page has no sections: write no changes and report `"Edited page '<pageSlug>': no sections to edit"`

---

## Complete worked example

Task message received:
```
task_assigned
task_id=abc-789
type=page_edit
payload={"pageSlug":"about","instructions":"Tighten copy across the whole page, brand voice: confident and minimal"}

Carry out the task and then call report_task_done with the task_id above.
```

Page `content/drafts/about.json` (read first):
```json
{
  "slug": "about",
  "seo": { "title": "About Us — My Site", "description": "We are a team of builders" },
  "sections": [
    {
      "id": "hero-1",
      "type": "Hero",
      "data": { "title": "# We are a small team with big ambitions", "subtitle": "Building tools for the modern web" }
    },
    {
      "id": "text-1",
      "type": "TextBlock",
      "data": { "body": "## Our story\n\nWe started in 2022 with the goal of making content management much simpler and more accessible for small teams and independent developers who want full control." }
    }
  ]
}
```

1. Read schemas:
   - `agntcms/sections/Hero/index.ts` → `{ title: TextField, subtitle: TextField }`.
   - `agntcms/sections/TextBlock/index.ts` → `{ body: RichTextField }`.
2. Apply instructions to Hero:
   - `title`: `"# Small team. Big tools."` (shorter, confident, minimal).
   - `subtitle`: `"Built for developers who want control."` (shorter).
3. Apply instructions to TextBlock:
   - `body`: `"## Our story\n\nStarted in 2022 to make content management simple for small teams."` (tightened, no loss of substance).
4. Instructions do not mention SEO — leave `seo` unchanged.
5. Write updated `content/drafts/about.json` with both sections' `data` fields updated.
6. Call `report_task_done(task_id="abc-789", result="Edited page about: tightened copy in Hero, TextBlock (2 sections)")`.

---

## Key rules

1. **Always write to `content/drafts/`**, never to `content/pages/`.
2. **Section `id`, `type`, and order are immutable.** Only `data` field values change.
3. **Always call `report_task_done`**, even on error. Never leave a task hanging.
4. **Read every section's schema first**, then edit — do not guess field names or types.
5. **SEO fields are in scope only when the instructions clearly target them.** Do not edit
   speculatively.
6. **Structural changes (add/remove/reorder) are out of scope.** Note the limitation in the
   result message if the instructions request them.
7. **Keep the diff reviewable.** Apply instructions faithfully; do not over-expand or invent
   content.
8. **Do not publish** after writing the draft — the user publishes from the UI.
9. **Never read image files** (png, jpg, jpeg, gif, webp, svg). Image values are `ImageValue` objects — opaque, never open the actual image files.
