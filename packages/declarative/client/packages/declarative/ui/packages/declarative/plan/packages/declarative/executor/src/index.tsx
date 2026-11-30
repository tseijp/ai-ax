import { run } from '@ai-ax/client-ui-share'

export { Plan } from '@ai-ax/client-ui-plan-executor-dom'

export const execute = (bytes: Uint8Array) => run(bytes).length
