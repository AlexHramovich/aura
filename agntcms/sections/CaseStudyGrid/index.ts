import { defineSection } from '@agntcms/next'
import { schema } from './schema'
import { CaseStudyGridComponent } from './component'

export const CaseStudyGrid = defineSection({
  name: 'CaseStudyGrid',
  category: 'Social Proof',
  schema,
  component: CaseStudyGridComponent,
})
