import { run } from '@ai-ax/client-ui-share'

export { Excel } from '@ai-ax/client-ui-excel-executer-dom'

export const execute = (bytes: Uint8Array) => run(bytes).length
