import { patch, run, snap } from '@ai-ax/client-ui-share'
import { KEY, chatOf } from '@ai-ax/client-ui-chat-share'
import { createWire } from '@ai-ax/client-ui-chat-executor-wire'
import { createVoice } from '@ai-ax/client-ui-chat-executor-voice'

export { Chat } from '@ai-ax/client-ui-chat-executor-dom'

const _wire = createWire()

const _voice = createVoice()

const _EMITS: Record<string, (detail: any) => void> = {
        fresh: () => patch({ [KEY]: { ...chatOf(snap()), id: crypto.randomUUID() } }, true),
        post: (detail) => void _wire.post(detail),
        stop: () => _wire.stop(),
        listen: (isOn) => _voice.listen(isOn),
        speak: (parts) => _voice.speak(parts),
        rest: () => _voice.rest(),
        hush: () => _voice.hush(),
}

export const execute = (bytes: Uint8Array) => {
        const emits = run(bytes)
        emits.forEach(({ type, detail }) => _EMITS[type]?.(detail))
        return emits.length
}
