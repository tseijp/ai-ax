import { run } from '@ai-ax/client-ui-share'

export { Plan } from '@ai-ax/client-ui-plan-executer-dom'

export const execute = (bytes: Uint8Array) => run(bytes).length
