import { defineSection } from '@agntcms/next'
import { schema } from './schema'
import { PricingTiersComponent } from './component'

export const PricingTiers = defineSection({
  name: 'PricingTiers',
  category: 'Content',
  schema,
  component: PricingTiersComponent,
})
