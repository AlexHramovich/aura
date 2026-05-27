import { defineSection } from '@agntcms/next'
import { schema } from './schema'
import { HeroComponent } from './component'

export const Hero = defineSection({
  name: 'Hero',
  category: 'Hero',
  schema,
  component: HeroComponent,
})
