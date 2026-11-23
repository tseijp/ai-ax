import { run } from '@ai-ax/client-ui-share'

export { Slide } from '@ai-ax/client-ui-slide-executer-dom'

export const execute = (bytes: Uint8Array) => run(bytes).length
