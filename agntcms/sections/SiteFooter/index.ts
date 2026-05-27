import { defineSection } from '@agntcms/next'
import { schema } from './schema'
import { SiteFooterComponent } from './component'

export const SiteFooter = defineSection({
  name: 'SiteFooter',
  category: 'Global',
  schema,
  component: SiteFooterComponent,
})
