import { Board } from '@ai-ax/client-ui-slide-executor-board'
import { Fit, Float, Frame, Masonry, Side } from '@ai-ax/client-ui-slide-executor-stage'

export { AREA, DEVICES } from '@ai-ax/client-ui-slide-executor-board'

const _STAGE = { Float, Side, Frame, Fit, Masonry }

export const Slide: typeof Board & typeof _STAGE = Object.assign(Board, _STAGE)
