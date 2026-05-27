import { defineSection } from '@agntcms/next'
import { schema } from './schema'
import { CompareTableComponent } from './component'

export const CompareTable = defineSection({
  name: 'CompareTable',
  category: 'Content',
  schema,
  component: CompareTableComponent,
})
