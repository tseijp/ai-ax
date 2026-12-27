import { fire } from '@ai-ax/client-share'
import { AREA } from '@ai-ax/client-r2-share'

const _held = new Map<string, any>()

export const hold = (event: any) => void _held.set(event.type, event)

export const replay = () => {
        const found = [..._held.values()]
        _held.clear()
        found.forEach((event) => fire(AREA, event))
}
