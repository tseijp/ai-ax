import wasm from '#client-form'
import { createArea, createCompiler } from '@ai-ax/client-share'
import { DEVICES } from '@ai-ax/client-ui-form-executor'
import { AREA } from '@ai-ax/client-ui-form-share'

export { Form } from '@ai-ax/client-ui-form-executor'

export const form = createArea(AREA, createCompiler(wasm), DEVICES)
