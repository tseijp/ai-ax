import { createGhost } from './ghost'
import { createGrab } from './grab'
import type { Grab, Target } from './grab'
export const createFileDrag = (over: Target, onDrop: (id: string, drop: string) => void) => {
        const ghost = createGhost()
        const refs = new Map<string, Grab>()
        return (id: string, zone = '') => {
                const key = `${zone}:${id}`
                if (!refs.has(key)) refs.set(key, createGrab(id, zone, ghost, over, (drop) => onDrop(id, drop)))
                return refs.get(key)!
        }
}
export type { Target } from './grab'
