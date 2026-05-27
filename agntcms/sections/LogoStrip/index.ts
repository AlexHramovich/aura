import { defineSection } from '@agntcms/next'
import { schema } from './schema'
import { LogoStripComponent } from './component'

export const LogoStrip = defineSection({
  name: 'LogoStrip',
  category: 'Social Proof',
  schema,
  component: LogoStripComponent,
})
