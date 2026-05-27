import { TextField, SelectField, ListField } from '@agntcms/next'

export const schema = {
  label: TextField,
  meta: TextField,
  // strip = single inline row (home); wall = bordered grid (customers).
  layout: SelectField([
    { value: 'strip', label: 'Strip (single row)' },
    { value: 'wall', label: 'Wall (grid)' },
  ]),
  logos: ListField({
    name: TextField,
    // Typeface treatment for the wordmark.
    style: SelectField([
      { value: 'serif', label: 'Serif (italic)' },
      { value: 'sans', label: 'Sans (bold)' },
      { value: 'mono', label: 'Mono' },
    ]),
  }),
}
