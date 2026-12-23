import wasm from '#client-excel'
import { createArea, createCompiler } from '@ai-ax/client-share'
import { AREA } from '@ai-ax/client-ui-excel-share'

export { Excel } from '@ai-ax/client-ui-excel-executor'

export const excel = createArea(AREA, createCompiler(wasm), {})
