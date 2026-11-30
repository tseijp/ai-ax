import { run } from '@ai-ax/client-share'
import { mount, rest, setRotated, showGuide } from '@ai-ax/client-ui-slide-executor-gesture'

export { Slide } from '@ai-ax/client-ui-slide-executor-dom'

const _EMITS: Record<string, (detail: any) => void> = {
        mount: () => mount(),
        guide: (detail) => showGuide(detail),
        rest: () => rest(),
        lens: (isRotated) => setRotated(!!isRotated),
}

export const execute = (bytes: Uint8Array) => {
        const emits = run(bytes)
        emits.forEach(({ type, detail }) => _EMITS[type]?.(detail))
        return emits.length
}
