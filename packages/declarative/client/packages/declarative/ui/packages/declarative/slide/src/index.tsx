import wasm from '#client-slide'
import { createArea, createCompiler } from '@ai-ax/client-share'
import { DEVICES } from '@ai-ax/client-ui-slide-executor'
import { AREA } from '@ai-ax/client-ui-slide-share'

export { Slide } from '@ai-ax/client-ui-slide-executor'

export const slide = createArea(AREA, createCompiler(wasm), DEVICES)
