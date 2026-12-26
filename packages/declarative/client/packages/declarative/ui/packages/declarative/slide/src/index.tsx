import { AREA, DEVICES } from '@ai-ax/client-ui-slide-executor'
import { areaOf } from '@ai-ax/client-ui-slide-share'

export { Slide } from '@ai-ax/client-ui-slide-executor'

export { PAPERS, Paper, paperOf, printOut } from '@ai-ax/client-ui-slide-print'

export const slide = areaOf(AREA, DEVICES)
