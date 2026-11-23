import { run } from '@ai-ax/client-ui-share'
import { Chat, wire } from '@ai-ax/client-ui-chat-executer-dom'
import { bodyOf } from '@ai-ax/client-ui-chat-executer-share'

export { Chat }

const _EMITS: Record<string, (detail: any) => void> = {
        post: (detail) => void wire.post(bodyOf(detail)),
        stop: () => wire.stop(),
}

export const execute = (bytes: Uint8Array) => {
        const emits = run(bytes)
        emits.forEach(({ type, detail }) => _EMITS[type]?.(detail))
        return emits.length
}
