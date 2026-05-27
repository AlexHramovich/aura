---
name: agntcms-text-edit
user-invocable: true
description: Handles text_edit tasks assigned by the framework — applies free-form user instructions to a single named field inside a draft section, then calls report_task_done.
---

# agntcms Text Edit

Load the `agntcms-structure` and `agntcms-content-fs` skills before this one. This skill
covers the complete workflow for handling a `text_edit` task dispatched by the UI.

---

## How the task arrives

The task arrives as a channel message from the agntcms MCP channel server. Claude Code
delivers it as a user turn in the agent loop via `notifications/claude/channel`.

The message has this exact format:

```
task_assigned
task_id=<uuid>
type=text_edit
payload={"pageSlug":"home","sectionId":"hero-1","fieldPath":"title","currentValue":"# Welcome","instructions":"Make the title more punchy and mention AI"}

Carry out the task and then call report_task_done with the task_id above.
```

Parse the values you need:
- `task_id` — the UUID you must pass to `report_task_done`.
- `type` — confirms this is a `text_edit` task (verify before proceeding).
- `payload.pageSlug` — which page to operate on.
- `payload.sectionId` — the stable `id` of the section that contains the field.
- `payload.fieldPath` — dotted path from `data` to the target field (e.g. `"title"`, `"cta.label"`).
- `payload.currentValue` — the field's current string value, provided for context.
- `payload.instructions` — free-form editorial instructions from the user.

---

## Step 1: Read the authoritative content file

Follow the draft-first rule from `agntcms-content-fs`:

1. Check whether `content/drafts/<pageSlug>.json` exists.
   - If it exists: read it — it is the working copy.
   - If it does not exist: read `content/pages/<pageSlug>.json`.

If neither file exists, the page is unknown. Jump straight to the error path.

---

## Step 2: Locate the target section

In the `sections` array of the content file, find the entry whose `id` matches `sectionId`.

If no entry matches, the section is unknown. Jump to the error path.

---

## Step 3: Resolve the field path and confirm its type

Traverse the section's `data` object using `fieldPath` as a dotted key sequence.
For example, `fieldPath="cta.label"` means `data.cta.label`.

If the path does not resolve to a string value, the field is missing or malformed.
Jump to the error path.

Open `agntcms/sections/<type>/index.ts` (where `type` is the section's `type` field) to
confirm the field's declared type:
- **`TextField`** — plain or lightly structured text, rendered as Markdown. May use headings.
  Write a concise replacement; do not add structural complexity.
- **`RichTextField`** — rich editorial content with full Markdown support. Multi-paragraph
  output is appropriate when the instructions call for it.

Understanding the declared type is necessary to decide how much Markdown structure is
appropriate in the new value. If the schema file cannot be read, proceed with the type
implied by the current value's formatting, but note the limitation in the result message.

---

## Step 4: Apply the instructions

Produce a new string value that satisfies the instructions, constrained to the single field.

Constraints you must respect:
- **Scope is exactly one field.** Do not edit any other field or section, even if the
  instructions make a general remark about the page.
- **Heading hierarchy.** Follow the SEO heading rules from `agntcms-content-fs`. A `# `
  heading may only appear in a field that already holds the page's h1 (typically the Hero
  title). If `currentValue` already uses `# `, preserve that heading level. If it uses `## `,
  do not upgrade it to `# `. Section JSX no longer wraps `<EditableRichText>` in a semantic
  tag — the markdown source is the sole source of the heading level. When replacing a
  `RichTextField` value: preserve the `#` / `##` / `###` prefix if the original had one, or
  add it if you are converting plain text into a heading. Dropping or changing the prefix
  silently changes the rendered heading level.
- **Keep it concise.** This is a targeted field edit, not a full creative rewrite. One
  well-chosen value is better than a long output.
- **Plain text in `TextField` fields.** A `TextField` field may render Markdown headings and emphasis
  but is not a prose document — keep the replacement at the same structural weight as
  `currentValue`.
- **Never read image files.** Image field values are `ImageValue` objects (`{ filename, alt }`),
  not plain strings. If `fieldPath` resolves to an object rather than a string, the field is an
  image field — skip it and jump to the error path with "field is not a text field".

---

## Step 5: Write the updated draft

Build the updated page JSON:
- Keep all page-level fields unchanged (`slug`, `seo`).
- Keep all other sections unchanged.
- In the target section, update only the field at `fieldPath`. All other fields in that
  section's `data` remain identical to what you read.

To update a nested field (e.g. `fieldPath="cta.label"`), set `data.cta.label` to the new
value and leave `data.cta` otherwise intact.

Write the result to `content/drafts/<pageSlug>.json`. Always write to `drafts/`, never
directly to `content/pages/<pageSlug>.json`.

---

## Step 6: Report completion

Call the `report_task_done` MCP tool:

```
report_task_done(
  task_id = "<the task_id from the original message>",
  result  = "Updated home → hero-1 → title"
)
```

The result string is human-readable and appears in the UI. Include the page slug, section id,
and field path so the user knows exactly what changed.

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
  result  = "Error: field 'title' not found in section 'hero-1' on page 'home'"
)
```

Do not leave files in a partially modified state. If you wrote a partial draft before the
error occurred, leave it as-is — it is safe for the user to inspect or discard.

Common error cases and their messages:
- Page file not found: `"Error: page '<pageSlug>' not found in content/pages/ or content/drafts/"`
- Section id not found: `"Error: section '<sectionId>' not found on page '<pageSlug>'"`
- Field path not found: `"Error: field '<fieldPath>' not found in section '<sectionId>' on page '<pageSlug>'"`
- Field is not a string: `"Error: field '<fieldPath>' in section '<sectionId>' is not a text field"`

---

## Complete worked example

Task message received:
```
task_assigned
task_id=abc-123
type=text_edit
payload={"pageSlug":"home","sectionId":"hero-1","fieldPath":"title","currentValue":"# Welcome","instructions":"Make the title more punchy and mention AI"}

Carry out the task and then call report_task_done with the task_id above.
```

1. Check `content/drafts/home.json` — exists, read it.
2. Find `{ "id": "hero-1", "type": "Hero", "data": { "title": "# Welcome", "image": { "filename": "abc123def456.jpg", "alt": "Descriptive alt text" } } }`.
3. Resolve `fieldPath="title"` → `data.title = "# Welcome"`.
4. Read `agntcms/sections/Hero/index.ts` — schema declares `title` as `TextField`.
5. Apply instructions: `currentValue` uses `# `, so preserve h1 level. New value:
   `"# Build with AI, ship with confidence"`.
6. Write updated `content/drafts/home.json` with only `sections[hero-1].data.title` changed.
7. Call `report_task_done(task_id="abc-123", result="Updated home → hero-1 → title")`.

---

## Key rules

1. **Always write to `content/drafts/`**, never to `content/pages/`.
2. **Edit exactly one field.** Scope is the single field at `fieldPath`; everything else is
   untouched.
3. **Always call `report_task_done`**, even on error. Never leave a task hanging.
4. **Read the section schema** to confirm the field type before applying instructions — the
   appropriate use of Markdown differs between `TextField` and `RichTextField`.
5. **Preserve heading hierarchy.** Match the heading level of `currentValue`; never promote
   a field to h1 unless it already is h1.
6. **Do not publish** after writing the draft — the user publishes from the UI.
7. **Never read image files** (png, jpg, jpeg, gif, webp, svg). Image field values are
   `ImageValue` objects — if a field value is not a plain string, it is an image field; report an error.
