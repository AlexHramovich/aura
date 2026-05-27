import { defineSection } from '@agntcms/next'
import { schema } from './schema'
import { AddOnsComponent } from './component'

export const AddOns = defineSection({
  name: 'AddOns',
  category: 'Content',
  schema,
  component: AddOnsComponent,
})
