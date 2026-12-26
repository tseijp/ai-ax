import { createWire } from '@ai-ax/client-ai-executor-device-wire'
import { createVoice } from '@ai-ax/client-ai-executor-device-voice'

const _wire = createWire()

const _voice = createVoice()

export const DEVICES: Record<string, (detail: any) => void> = {
        fresh: () => _wire.fresh(),
        post: (detail) => void _wire.post(detail),
        stop: () => _wire.stop(),
        listen: (isOn) => _voice.listen(isOn),
        speak: (parts) => _voice.speak(parts),
        rest: () => _voice.rest(),
        hush: () => _voice.hush(),
}
