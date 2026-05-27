import { defineSection } from '@agntcms/next'
import { schema } from './schema'
import { SpecsStripComponent } from './component'

export const SpecsStrip = defineSection({
  name: 'SpecsStrip',
  category: 'Content',
  schema,
  component: SpecsStripComponent,
})
