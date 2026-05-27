import { defineSection } from '@agntcms/next'
import { schema } from './schema'
import { FaqSectionComponent } from './component'

export const FaqSection = defineSection({
  name: 'FaqSection',
  category: 'Content',
  schema,
  component: FaqSectionComponent,
})
