import wasm from '#client-ui-form.wasm'
import { createArea, createCompiler } from '@ai-ax/client-share'
import { AREA, DEVICES } from '@ai-ax/client-ui-form-executor'

export { Form } from '@ai-ax/client-ui-form-executor'

export const form = createArea(AREA, createCompiler(wasm), DEVICES)
