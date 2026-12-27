import { dragEvent, dropEvent, fire, snap } from '@ai-ax/client-share'
import { AREA, localOf } from '@ai-ax/client-r2-share'
import { createGhost } from './ghost.ts'
import { createOver } from './over.ts'
import { isFileDrag, walk } from './files.ts'
import { send } from './send.ts'

export { save } from './files.ts'

export { init, pick } from './send.ts'

const _HOLD = 300

const _FAR = 8

const _over = createOver()

const _ghost = createGhost()

const _grabs = new WeakSet<Element>()

const _swallow = (e: Event) => (e.preventDefault(), e.stopPropagation())

const _lock = (isOn: boolean) => Object.assign(document.body.style, { userSelect: isOn ? 'none' : '', cursor: isOn ? 'grabbing' : '' })

export const reveal = (id: string) => ['list', 'item'].forEach((zone) => document.querySelector(`[data-zone=${zone}][data-id="${CSS.escape(id)}"]`)?.scrollIntoView({ block: 'nearest' }))

const _grab = (el: Element) => {
        const idOf = () => el.getAttribute('data-grab') ?? ''
        const idsOf = (): string[] => {
                const { checked } = localOf(snap())
                return el.getAttribute('data-zone') !== 'tree' && checked.includes(idOf()) ? checked : [idOf()]
        }
        const grow = () => {
                g.memo.isMoved = true
                navigator.vibrate?.(15)
                _lock(true)
                const ids = idsOf()
                _ghost.start(el, g.value[0], g.value[1], ids.length)
                _over.begin(el.getAttribute('data-zone') ?? '', (hit, drop) => el.contains(hit) || ids.some((id) => drop === id || drop.startsWith(`${id}/`)))
        }
        const begin = () => {
                clearTimeout(g.memo.timer)
                g.memo.isMoved = false
                g.memo.isTouch = g.event?.pointerType === 'touch'
                if (g.memo.isTouch) g.memo.timer = setTimeout(() => g.active && grow(), _HOLD)
        }
        const during = () => {
                const isFar = Math.hypot(g.movement[0], g.movement[1]) > _FAR
                if (g.memo.isTouch && !g.memo.isMoved) return void (isFar && clearTimeout(g.memo.timer))
                if (!g.memo.isMoved && !isFar) return
                if (!g.memo.isMoved) grow()
                _ghost.move(g.value[0], g.value[1])
                _over.move(g.value[0], g.value[1])
        }
        const finish = () => {
                const drop = g.memo.isMoved && !g.isLost ? _over.read() : null
                _over.end()
                _ghost.end()
                _lock(false)
                if (g.memo.isMoved) (window.addEventListener('click', _swallow, { capture: true, once: true }), setTimeout(() => window.removeEventListener('click', _swallow, { capture: true }), 0))
                if (drop !== null) fire(AREA, { type: 'drop', from: idOf(), id: drop, isMany: idsOf().length > 1 })
        }
        const guard = (e: Event) => {
                if (!g.active) return
                if (e.type === 'contextmenu' && g.memo.isTouch) return _swallow(e)
                if (g.memo.isMoved) e.preventDefault()
        }
        const g: any = dragEvent(() => (g.isDragStart && begin(), g.isDragging && during(), g.isDragEnd && finish()), (e: any) => e.button === 0 && !e.target?.closest?.('button, a, input, label'))
        g.mount(el)
        el.addEventListener('contextmenu', guard)
        el.addEventListener('touchmove', guard, { passive: false })
}

const _lazy = (e: Event) => {
        const el = (e.target as Element | null)?.closest?.('[data-grab]')
        if (!el || _grabs.has(el)) return
        _grabs.add(el)
        _grab(el)
}

const _drop: any = dropEvent(() => {
        const dir = _drop.isDropEnd && _drop.event.type === 'drop' ? _over.read() : null
        if (_drop.isDropStart) _over.begin('os', () => snap().mode === 'trash')
        if (_drop.isDropping) _over.move(_drop.value[0], _drop.value[1])
        if (_drop.isDropEnd) _over.end()
        if (dir !== null) void walk(_drop.event.dataTransfer).then((items) => send(items, dir, false))
}, isFileDrag)

export const mount = () => {
        if (_drop.target) return
        document.addEventListener('pointerdown', _lazy, true)
        document.addEventListener('touchstart', _lazy, { capture: true, passive: true })
        _drop.mount(document.body)
}
