import { defineSection } from '@agntcms/next'
import { schema } from './schema'
import { PressQuotesComponent } from './component'

export const PressQuotes = defineSection({
  name: 'PressQuotes',
  category: 'Social Proof',
  schema,
  component: PressQuotesComponent,
})
