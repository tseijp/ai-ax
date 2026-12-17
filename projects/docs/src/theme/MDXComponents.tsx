import MDXComponents from '@theme-original/MDXComponents'
import { Doors } from '@site/src/tag/doors'
import { Go, Lead, Scene, Start } from '@site/src/tag/page'
import { Paper } from '@site/src/tag/paper'
import { Replay, Reply, Say } from '@site/src/tag/replay'

const components = { ...MDXComponents, wrapper: Paper, Doors, Go, Lead, Replay, Reply, Say, Scene, Start }

export default components
