import { defineSection } from '@agntcms/next'
import { schema } from './schema'
import { ConnectorWallComponent } from './component'

export const ConnectorWall = defineSection({
  name: 'ConnectorWall',
  category: 'Content',
  schema,
  component: ConnectorWallComponent,
})
