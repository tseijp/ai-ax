import { vec2 } from '@ai-ax/share'

const _EVENTS = { dropStart: 'dragenter', dropping: 'dragover', dropLeave: 'dragleave', dropEnd: 'drop' }

export const dropEvent = <El extends Element = Element>(onDrop?: () => void, canStart: (event: DragEvent) => boolean = () => true) => {
        let _wasActive = false
        const _aim = (e: DragEvent) => {
                e.preventDefault()
                self.event = e
                vec2(e.clientX, e.clientY, self.value)
        }
        const _each = (target: any, name: 'addEventListener' | 'removeEventListener') => Object.entries(_EVENTS).forEach(([key, event]) => target[name](event, self[key]))
        const self: any = {
                active: false,
                depth: 0,
                value: vec2(0, 0),
                target: null,
                event: null,
                memo: {},
                isDropStart: false,
                isDropping: false,
                isDropEnd: false,
                drop() {
                        self.isDropStart = self.active && !_wasActive
                        self.isDropping = self.active && _wasActive
                        self.isDropEnd = !self.active && _wasActive
                        onDrop?.()
                        _wasActive = self.active
                },
                dropStart(e: DragEvent) {
                        self.depth++
                        if (self.active || !canStart(e)) return
                        _aim(e)
                        _wasActive = false
                        self.active = true
                        self.drop()
                },
                dropping(e: DragEvent) {
                        if (!self.active) return
                        _aim(e)
                        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'
                        self.drop()
                },
                dropLeave(e: DragEvent) {
                        if (self.depth > 0) self.depth--
                        if (self.depth > 0 || !self.active) return
                        self.event = e
                        self.active = false
                        self.drop()
                },
                dropEnd(e: DragEvent) {
                        self.depth = 0
                        if (!self.active) return
                        _aim(e)
                        self.active = false
                        self.drop()
                },
                mount(target: El) {
                        self.target = target
                        _each(target, 'addEventListener')
                },
                clean() {
                        if (!self.target) return
                        _each(self.target, 'removeEventListener')
                        self.depth = 0
                        self.active = false
                },
                ref: (el: El | null) => (el ? self.mount(el) : self.clean()),
        }
        return self
}
