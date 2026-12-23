import { put } from '@ai-ax/client-share'
import { AREA } from '@ai-ax/client-ai-share'
import { createWire } from '@ai-ax/client-ai-executor-wire'
import { createVoice } from '@ai-ax/client-ai-executor-voice'

export { Chat } from '@ai-ax/client-ai-executor-dom'

const _wire = createWire()

const _voice = createVoice()

export const DEVICES: Record<string, (detail: any) => void> = {
        fresh: () => put(AREA, { id: crypto.randomUUID() }),
        post: (detail) => void _wire.post(detail),
        stop: () => _wire.stop(),
        listen: (isOn) => _voice.listen(isOn),
        speak: (parts) => _voice.speak(parts),
        rest: () => _voice.rest(),
        hush: () => _voice.hush(),
}
