import { defineSection } from '@agntcms/next'
import { schema } from './schema'
import { SubHeroComponent } from './component'

export const SubHero = defineSection({
  name: 'SubHero',
  category: 'Hero',
  schema,
  component: SubHeroComponent,
})
