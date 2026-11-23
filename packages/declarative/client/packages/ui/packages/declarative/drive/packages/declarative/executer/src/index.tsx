import { run } from '@ai-ax/client-ui-share'
import { urlOf } from '@ai-ax/client-ui-drive-executer-share'

export { Layout, Left, Main, Preview, Tree } from '@ai-ax/client-ui-drive-executer-dom'

const _EMITS: Record<string, (detail: any) => void> = {
        open: (id) => void window.open(urlOf(id), '_blank'),
}

export const execute = (bytes: Uint8Array) => {
        const emits = run(bytes)
        emits.forEach(({ type, detail }) => _EMITS[type]?.(detail))
        return emits.length
}
