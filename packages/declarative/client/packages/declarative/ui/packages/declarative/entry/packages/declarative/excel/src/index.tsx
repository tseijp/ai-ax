import wasm from '#client-ui-entry-excel.wasm'
import { createArea, createCompiler } from '@ai-ax/client-share'
import { AREA } from '@ai-ax/client-ui-entry-excel-executor'

export { Excel } from '@ai-ax/client-ui-entry-excel-executor'

export const excel = createArea(AREA, createCompiler(wasm), {})
