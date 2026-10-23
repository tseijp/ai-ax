import { dropEvent } from '../../../utils/event'
import { isFileDrag, walk } from './files'
import type { Dropped } from './files'
export interface Target {
        begin(zone: string, skip: () => boolean): void
        move(x: number, y: number): void
        read(): string | null
        end(): void
}
export const createFileDrop = (over: Target, zone: string, onDrop: (items: Dropped[], drop: string) => void, canDrop: () => boolean = () => true) => {
        const begin = () => over.begin(zone, () => !canDrop())
        const during = () => over.move(g.value[0], g.value[1])
        const finish = () => {
                const drop = g.event.type === 'drop' ? over.read() : null
                over.end()
                if (drop === null) return
                void walk(g.event.dataTransfer).then((items) => onDrop(items, drop))
        }
        const g = dropEvent(() => {
                if (g.isDropStart) begin()
                if (g.isDropping) during()
                if (g.isDropEnd) finish()
        }, isFileDrag)
        return g.ref as (el: Element | null) => void
}
export type { Dropped } from './files'
