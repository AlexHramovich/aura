import { defineSection } from '@agntcms/next'
import { schema } from './schema'
import { FeatureGridComponent } from './component'

export const FeatureGrid = defineSection({
  name: 'FeatureGrid',
  category: 'Features',
  schema,
  component: FeatureGridComponent,
})
