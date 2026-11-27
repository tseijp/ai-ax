import { run } from '@ai-ax/client-ui-share'

export { Slide } from '@ai-ax/client-ui-slide-executor-dom'

export const execute = (bytes: Uint8Array) => run(bytes).length
