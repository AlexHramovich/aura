---
name: agntcms-section-edit
user-invocable: true
description: Handles section_edit tasks assigned by the framework — applies free-form user instructions to every field in a single section's data, then calls report_task_done.
---

# agntcms Section Edit

Load the `agntcms-structure` and `agntcms-content-fs` skills before this one. This skill
covers the complete workflow for handling a `section_edit` task dispatched by the UI.

---

## How the task arrives

The task arrives as a channel message from the agntcms MCP channel server. Claude Code
delivers it as a user turn in the agent loop via `notifications/claude/channel`.

The message has this exact format:

```
task_assigned
task_id=<uuid>
type=section_edit
payload={"pageSlug":"home","sectionId":"hero-1","currentType":"Hero","instructions":"Shorten every field and remove the subtitle"}

Carry out the task and then call report_task_done with the task_id above.
```

Parse the values you need:
- `task_id` — the UUID you must pass to `report_task_done`.
- `type` — confirms this is a `section_edit` task (verify before proceeding).
- `payload.pageSlug` — which page to operate on.
- `payload.sectionId` — the stable `id` of the section to edit.
- `payload.currentType` — the section's current type name (used to read the schema).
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

## Step 3: Read the section's schema

Open `agntcms/sections/<currentType>/index.ts`. This file contains the `defineSection` call
and the schema for the section type. Read it to understand every field that exists in `data`:
- The name of each field.
- The field type of each field (`TextField`, `RichTextField`, `ImageField`, `ReferenceField`).

If the file does not exist, `currentType` is not a registered section. Jump to the error path.

---

## Step 4: Apply the instructions to the section's `data`

Produce a new `data` object by applying the instructions to the current values. Work field by
field through the schema.

Constraints you must respect:

- **The section `type` does NOT change.** This skill edits content within the current schema.
  If the instructions imply switching to a different section type (e.g. "turn this into a
  TextBlock"), do not switch the type. Instead, do your best to honour the spirit of the
  request within the current schema's fields, and note the limitation in the result message
  (e.g. `"Edited home → hero-1 (Hero): shortened all fields; note: type changes require
  section-replace"`). This rule is non-negotiable — `section_replace` is the dedicated skill
  for type changes.
- **The section `id` does NOT change.** Only `data` is modified.
- **Do not touch other sections.** Instructions that reference the page broadly ("make
  the whole page shorter") apply only to this section's fields.
- **Heading hierarchy.** Follow the SEO heading rules from `agntcms-content-fs`. Do not
  promote or demote a field's heading level unless the instructions explicitly say to. Section
  JSX no longer wraps `<EditableRichText>` in a semantic tag — the markdown source is the
  sole source of the heading level. When rewriting a `RichTextField` value: preserve the
  `#` / `##` / `###` prefix if the original had one, or add it if you are promoting plain
  text to a heading. Dropping the prefix silently demotes the element from a heading to a
  paragraph.
- **ImageField fields.** Leave `ImageField` field values unchanged — pass the `ImageValue` object through
  as-is. Instructions about images that require visual inspection cannot be executed here; note
  the limitation in the result if the user's instructions appear to target an image field.
- **Never read image files.** Image values are `ImageValue` objects; never open the actual image files.
- **ReferenceField fields.** Leave `ReferenceField` field values unchanged unless the instructions
  explicitly name a new reference value. Reference resolution is outside scope here.

If a field named in the instructions does not exist in the schema (e.g. "remove the subtitle"
but there is no `subtitle` field), apply the instructions to the most semantically similar
field that exists and note the discrepancy in the result message.

---

## Step 5: Write the updated draft

Build the updated page JSON:
- Keep all page-level fields unchanged (`slug`, `seo`).
- Keep all other sections completely unchanged.
- Replace the target section's `data` with the new object from step 4.
  The `id` and `type` of the section remain exactly as they were.

Write the result to `content/drafts/<pageSlug>.json`. Always write to `drafts/`, never
directly to `content/pages/<pageSlug>.json`.

---

## Step 6: Report completion

Call the `report_task_done` MCP tool:

```
report_task_done(
  task_id = "<the task_id from the original message>",
  result  = "Edited home → hero-1 (Hero): shortened title and body, removed subtitle"
)
```

The result string is human-readable and appears in the UI. Include the page slug, section id,
type, and a brief description of what changed. If the instructions requested something outside
the schema (type change, image edit), mention the limitation.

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
  result  = "Error: section 'hero-1' not found on page 'home'"
)
```

Do not leave files in a partially modified state. If you wrote a partial draft before the
error occurred, leave it as-is — it is safe for the user to inspect or discard.

Common error cases and their messages:
- Page file not found: `"Error: page '<pageSlug>' not found in content/pages/ or content/drafts/"`
- Section id not found: `"Error: section '<sectionId>' not found on page '<pageSlug>'"`
- Unknown section type: `"Error: section type '<currentType>' not found in agntcms/sections/"`

---

## Complete worked example

Task message received:
```
task_assigned
task_id=abc-456
type=section_edit
payload={"pageSlug":"home","sectionId":"hero-1","currentType":"Hero","instructions":"Shorten every field and remove the subtitle"}

Carry out the task and then call report_task_done with the task_id above.
```

1. Check `content/drafts/home.json` — exists, read it.
2. Find `{ "id": "hero-1", "type": "Hero", "data": { "title": "# Welcome to our platform", "subtitle": "The easiest way to build content", "cta": "Get started today" } }`.
3. Read `agntcms/sections/Hero/index.ts` — schema is `{ title: TextField, subtitle: TextField, cta: TextField }`.
4. Apply instructions: shorten `title`, shorten `cta`, handle `subtitle` — the instructions say
   "remove the subtitle", but `subtitle` is a required `TextField` field in the schema. Set it to
   an empty string `""` (the closest we can do to removing it within the current schema) and
   note this in the result.
5. New `data`: `{ "title": "# Build faster", "subtitle": "", "cta": "Start now" }`.
6. Write updated `content/drafts/home.json` with only `sections[hero-1].data` changed.
7. Call `report_task_done(task_id="abc-456", result="Edited home → hero-1 (Hero): shortened title and cta; subtitle cleared (field cannot be fully removed from schema)")`.

---

## Key rules

1. **Always write to `content/drafts/`**, never to `content/pages/`.
2. **Only `data` changes.** The section `id` and `type` are immutable in this skill.
3. **Always call `report_task_done`**, even on error. Never leave a task hanging.
4. **Read the section schema** before editing — do not guess field names or types.
5. **Type changes are out of scope.** If the instructions imply a type change, work within the
   current schema and note the limitation in the result message. Redirect the user to
   `section_replace` if they want to switch types.
6. **Leave image and reference field values unchanged** unless the instructions explicitly
   provide a new literal value. Image values are `ImageValue` objects — copy them as-is for `ImageField` fields.
7. **Do not touch other sections** — scope is strictly the one section named in `sectionId`.
8. **Do not publish** after writing the draft — the user publishes from the UI.
9. **Never read image files** (png, jpg, jpeg, gif, webp, svg). Image values are `ImageValue` objects — opaque, never open the actual image files.
