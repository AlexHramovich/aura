import { defineSection } from '@agntcms/next'
import { schema } from './schema'
import { ProductModuleComponent } from './component'

export const ProductModule = defineSection({
  name: 'ProductModule',
  category: 'Content',
  schema,
  component: ProductModuleComponent,
})
