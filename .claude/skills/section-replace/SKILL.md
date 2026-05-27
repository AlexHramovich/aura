---
name: agntcms-section-replace
user-invocable: true
description: Handles section-replace tasks assigned by the framework. The task arrives as a channel message via the MCP channel server, the agent rewrites the draft via file tools, then calls report_task_done.
---

# agntcms Section Replace

Load the `agntcms-structure` and `agntcms-content-fs` skills before this one. This skill
covers the complete workflow for handling a `section_replace` task dispatched by the UI.

---

## How the task arrives

The task arrives as a channel message from the agntcms MCP channel server. Claude Code
delivers it as a user turn in the agent loop via `notifications/claude/channel`.

The message has this exact format:

```
task_assigned
task_id=<uuid>
type=section_replace
payload={"pageSlug":"home","sectionId":"hero-1","newType":"TextBlock"}

Carry out the task and then call report_task_done with the task_id above.
```

Parse the four values you need:
- `task_id` — the UUID you must pass to `report_task_done`.
- `type` — confirms this is a `section_replace` task (verify before proceeding).
- `payload.pageSlug` — which page to operate on.
- `payload.sectionId` — the stable `id` of the section to replace.
- `payload.newType` — the target section type name.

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

## Step 3: Read the new section type's schema

Open `agntcms/sections/<newType>/index.ts`. This file contains the `defineSection` call and
the schema for the new section type. Read it to understand:
- Which fields the new type requires.
- The field type of each field (`TextField`, `RichTextField`, `ImageField`, `ReferenceField`).

If the file does not exist, `newType` is not a registered section. Jump to the error path.

---

## Step 4: Build the replacement data payload

Construct a new `data` object for the replacement section:

**For `TextField` and `RichTextField` fields:**
- If the old section has a field with the same name and compatible type, carry the value over.
- Otherwise write a short, contextually appropriate placeholder (e.g. `"# Page title"` for a
  hero title field, `"## Section title\n\nAdd your content here."` for a body field). Use
  markdown heading syntax — see the heading hierarchy rules in `agntcms-content-fs`.
- Never leave a text field empty — empty text renders poorly and makes it unclear what goes
  there.

**For `ImageField` fields:**
- Image values are `ImageValue` objects: `{ "filename": "<asset>", "alt": "<description>" }`.
- If the old section has an image field and the replacement section also has an image field,
  carry the entire `ImageValue` object over as-is.
- If no image is available to carry over, use `{ "filename": "placeholder.png", "alt": "Placeholder image" }`.
  The user can replace it from the admin UI.

**For `ReferenceField` fields:**
- Carry the value over if the old section has a field with the same name.
- Otherwise use an empty string `""` as a placeholder.

The goal is a replacement section that renders without errors. Placeholder values are
acceptable; they make it obvious what still needs real content.

---

## Step 5: Write the updated draft

Build the updated page JSON:
- Keep all fields at the page level unchanged (`slug`, `seo`, other sections).
- In the `sections` array, replace the matched entry with:
  ```json
  {
    "id": "<original sectionId — unchanged>",
    "type": "<newType>",
    "data": { "<fields from step 4>" }
  }
  ```
- The `id` value stays exactly the same. Only `type` and `data` change.

Write the result to `content/drafts/<pageSlug>.json`. Always write to `drafts/`, never
directly to `content/pages/<pageSlug>.json`.

---

## Step 6: Report completion

Call the `report_task_done` MCP tool:

```
report_task_done(
  task_id = "<the task_id from the original message>",
  result  = "Replaced section hero-1 from Hero to TextBlock on page home"
)
```

Write the result string as a short, human-readable summary. Include the section id, the old
type, the new type, and the page slug. This text appears in the UI and in git history — make
it informative.

After calling `report_task_done`, do NOT publish the draft. The user will publish from the
admin UI when they are satisfied with the result.

---

## Error path

If anything prevents completion (page not found, section not found, unknown section type, file
read error), you MUST still call `report_task_done`. The task must not be left hanging.

Use an error description as the result:

```
report_task_done(
  task_id = "<task_id>",
  result  = "Error: section 'hero-1' not found on page 'home'"
)
```

Do not leave files in a partially modified state. If you wrote a draft before the error
occurred, leave it as-is — it is safe for the user to inspect or discard.

Common error cases and their messages:
- Page file not found: `"Error: page '<pageSlug>' not found in content/pages/ or content/drafts/"`
- Section id not found: `"Error: section '<sectionId>' not found on page '<pageSlug>'"`
- Unknown new type: `"Error: section type '<newType>' not found in agntcms/sections/"` 

---

## Complete worked example

Task message received:
```
task_assigned
task_id=abc-123
type=section_replace
payload={"pageSlug":"home","sectionId":"hero-1","newType":"TextBlock"}

Carry out the task and then call report_task_done with the task_id above.
```

1. Check `content/drafts/home.json` — exists, read it.
2. Find `{ "id": "hero-1", "type": "Hero", "data": { "title": "# Welcome", "image": { "filename": "abc123def456.jpg", "alt": "Descriptive alt text" } } }`.
3. Read `agntcms/sections/TextBlock/index.ts` — schema is `{ body: RichTextField }`.
4. Build replacement data: `{ "body": "## Welcome\n\nAdd your content here." }`.
   (No matching field to carry over; Hero's `title` is TextField, TextBlock's `body` is RichTextField.)
5. Write updated `content/drafts/home.json` with the section replaced.
6. Call `report_task_done(task_id="abc-123", result="Replaced section hero-1 from Hero to TextBlock on page home")`.

---

## Key rules

1. **Always write to `content/drafts/`**, never to `content/pages/`.
2. **Preserve the section `id`** — only `type` and `data` change.
3. **Always call `report_task_done`**, even on error. Never leave a task hanging.
4. **Read the new type's schema** before building the data payload — do not guess field names.
5. **Carry values over** where field names match to minimize placeholder content.
6. **Do not publish** after writing the draft — the user publishes from the UI.
7. **Never read image files** (png, jpg, jpeg, gif, webp, svg). Image values are `ImageValue` objects — copy them as-is, never open the actual image files.
