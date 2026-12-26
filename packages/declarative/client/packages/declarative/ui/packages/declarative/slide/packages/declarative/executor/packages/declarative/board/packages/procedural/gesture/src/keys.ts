import { itemsOf, kidsOf } from '@ai-ax/share'
import { fire, snap } from '@ai-ax/client-share'
import { roomOf } from './scene.ts'
import type { Given } from './types.ts'

export const AREA = 'slide'

const _CLIP = 'application/x-ai-ax-items'

const _FIELDS = 'input, textarea, select, [contenteditable=true], [data-part=grid]'

const _PICKED = '[data-part=slide-item][data-selected=true]:not(:has([data-container]))'

const _isTyping = (e: Event) => e.composedPath().some((node) => node instanceof Element && node.matches(_FIELDS))

const _isLive = () => !!document.querySelector('[data-part="slide-page"][data-live="true"]')

const _tool = (name: string) => (Array.from(document.querySelectorAll('[data-part=slide-float] [data-keys]')) as HTMLElement[]).find((node) => node.dataset.keys!.split(' ').includes(name))

const _picked = (): any[] => {
        const { page = '', selected = '' } = snap()
        const [sid, id, kid] = selected.split(':')
        const item = itemsOf(snap(), page, sid).find((found) => found.id === id)
        const kids = item ? kidsOf(snap(), page, sid, id) : []
        if (kid) return kids.filter((found) => found.id === kid)
        return item ? [{ ...item, items: kids }] : []
}

export const begin = (node: Element | null) => {
        const field = node?.querySelector('[contenteditable=true]') as HTMLElement | null
        if (!field || !_isLive()) return
        getSelection()!.selectAllChildren(field)
        getSelection()!.collapseToEnd()
        field.focus({ preventScroll: true })
}

const _press = (e: KeyboardEvent, isLost: () => boolean) => {
        const name = e.metaKey || e.ctrlKey ? `Mod+${e.altKey ? 'Alt+' : ''}${e.shiftKey ? 'Shift+' : ''}${e.key.toLowerCase()}` : e.key
        const field = (e.target as HTMLElement).closest?.('[data-eid] [contenteditable=true]') as HTMLElement | null
        const tool = _isTyping(e) || e.defaultPrevented ? null : _tool(name)
        if (tool) return (e.preventDefault(), tool.click())
        const isStart = e.target === document.body && !e.defaultPrevented && (name === 'Enter' || name.length === 1)
        if (isStart && name !== 'Enter' && isLost()) return e.preventDefault()
        if (isStart) return (name === 'Enter' && e.preventDefault(), begin(document.querySelector(_PICKED)))
        if (name !== 'Escape' || e.isComposing || e.defaultPrevented) return
        if (field) return (e.preventDefault(), field.blur())
        if (!_isTyping(e) && snap().selected && _isLive()) return (e.preventDefault(), void fire(AREA, { type: 'select', id: '' }))
}

const _copy = (e: ClipboardEvent) => {
        const items = _isTyping(e) || !_isLive() || String(getSelection()) ? [] : _picked()
        if (items.length === 0) return
        e.preventDefault()
        e.clipboardData!.setData(_CLIP, JSON.stringify(items))
        e.clipboardData!.setData('text/plain', items.map((item) => item.text ?? '').join('\n'))
        if (e.type === 'cut') _tool('Delete')?.click()
}

const _imagesOf = (held: DataTransfer | null) => Array.from(held?.files ?? []).filter((it) => it.type.startsWith('image/'))

const _sizeOf = async (file: File) => {
        const img = Object.assign(new Image(), { src: URL.createObjectURL(file) })
        await img.decode()
        URL.revokeObjectURL(img.src)
        return [img.naturalWidth / devicePixelRatio, img.naturalHeight / devicePixelRatio]
}

const _sent = async ({ asset, lost }: Given, page: string, files: File[]) => {
        const sent = asset ? await Promise.all(files.map((body) => fetch(asset, { method: 'POST', headers: { 'content-type': body.type }, body }))) : []
        const names = files.filter((_, at) => !sent[at]?.ok).map((it) => it.name)
        if (names.length > 0) throw new Error(`${lost}: ${names.join(', ')}`)
        const [made, sizes] = [await Promise.all(sent.map((it) => it.json())), await Promise.all(files.map(_sizeOf))]
        fire(AREA, { type: 'paste', page, room: roomOf(), items: made.map(({ id }, at) => ({ kind: 'image', src: id, size: sizes[at] })) })
}

const _paste = (given: Given, e: ClipboardEvent) => {
        if (!_isLive()) return
        const files = e.clipboardData!.getData('text/plain') ? [] : _imagesOf(e.clipboardData)
        if (files.length > 0) return (e.preventDefault(), void _sent(given, snap().page, files))
        if (_isTyping(e)) return
        const [held, text] = [_CLIP, 'text/plain'].map((type) => e.clipboardData!.getData(type))
        const items = held ? JSON.parse(held) : text.trim() ? [{ kind: 'text', text }] : []
        if (items.length > 0) fire(AREA, { type: 'paste', page: snap().page, items })
}

const _drop = (given: Given, e: DragEvent) => {
        const files = _imagesOf(e.dataTransfer)
        const isElse = !!(e.target as HTMLElement).closest?.('[data-drop], [data-part="left"]')
        if (files.length > 0 && !isElse && _isLive()) (e.preventDefault(), void _sent(given, snap().page, files))
}

export const listen = (given: Given) => {
        let _last: Element | null = null
        const _free = () => void (_last = null)
        const _isLost = () => !!_last && !_last.isConnected
        window.addEventListener('focusin', (e) => void (_last = (e.target as Element).closest(_FIELDS)), true)
        window.addEventListener('focusout', () => setTimeout(() => _isLost() || _free()), true)
        window.addEventListener('pointerdown', _free, true)
        window.addEventListener('keydown', (e) => (_press(e, _isLost), e.key.length > 1 && _free()))
        document.addEventListener('copy', _copy)
        document.addEventListener('cut', _copy)
        document.addEventListener('paste', (e) => _paste(given, e))
        document.addEventListener('drop', (e) => _drop(given, e))
}
