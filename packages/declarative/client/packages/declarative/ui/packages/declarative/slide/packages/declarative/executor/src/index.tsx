import { mount, rest, setRotated, showGuide } from '@ai-ax/client-ui-slide-executor-gesture'

export { Slide } from '@ai-ax/client-ui-slide-executor-dom'

export const DEVICES: Record<string, (detail: any) => void> = {
        mount: () => mount(),
        guide: (detail) => showGuide(detail),
        rest: () => rest(),
        lens: (isRotated) => setRotated(!!isRotated),
}
