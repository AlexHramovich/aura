import { defineSection } from '@agntcms/next'
import { schema } from './schema'
import { CaseHighlightComponent } from './component'

export const CaseHighlight = defineSection({
  name: 'CaseHighlight',
  category: 'Social Proof',
  schema,
  component: CaseHighlightComponent,
})
