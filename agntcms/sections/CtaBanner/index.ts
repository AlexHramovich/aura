import { defineSection } from '@agntcms/next'
import { schema } from './schema'
import { CtaBannerComponent } from './component'

export const CtaBanner = defineSection({
  name: 'CtaBanner',
  category: 'CTA',
  schema,
  component: CtaBannerComponent,
})
