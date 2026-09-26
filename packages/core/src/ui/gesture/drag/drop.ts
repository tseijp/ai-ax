import { createGhost } from './ghost'
import { createOver } from '../over/over'
import { createGrab } from './grab'
import type { Grab } from './grab'
export const createFileDrag = (onDrop: (id: string, drop: string) => void) => {
        const _ghost = createGhost()
        const _over = createOver()
        const _refs = new Map<string, Grab>()
        return (id: string, zone = '') => {
                const key = `${zone}:${id}`
                if (!_refs.has(key)) _refs.set(key, createGrab(id, zone, _ghost, _over, (drop) => onDrop(id, drop)))
                return _refs.get(key)!
        }
}
