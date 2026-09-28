import { dropEvent } from '../utils/drop'
import { createOver } from '../over/over'
import { isFileDrag, walk } from './files'
import type { Dropped } from './files'
export const createFileDrop = (zone: string, onDrop: (items: Dropped[], drop: string) => void, canDrop: () => boolean = () => true) => {
        const _over = createOver()
        const _begin = () => _over.begin(zone, () => !canDrop())
        const _during = () => _over.move(_gesture.value[0], _gesture.value[1])
        const _finish = () => {
                const drop = _gesture.event.type === 'drop' ? _over.read() : null
                _over.end()
                if (drop === null) return
                void walk(_gesture.event.dataTransfer).then((items) => onDrop(items, drop))
        }
        const _gesture = dropEvent(() => {
                if (_gesture.isDropStart) _begin()
                if (_gesture.isDropping) _during()
                if (_gesture.isDropEnd) _finish()
        }, isFileDrag)
        return _gesture.ref as (el: Element | null) => void
}
