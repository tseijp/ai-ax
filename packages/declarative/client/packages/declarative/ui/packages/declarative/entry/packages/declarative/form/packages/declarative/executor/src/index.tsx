import { patch } from '@ai-ax/client-share'

export { AREA, Form } from '@ai-ax/client-ui-entry-form-executor-dom'

const _done = (cause: string) => {
        patch(cause ? { sending: false, sent: false } : { sending: false, sent: true, draft: {} }, true)
        if (cause) throw new Error(`入力を保存できませんでした: ${cause}`)
}

const _post = ({ path, body }: { path: string; body: object }) =>
        fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
                .then((res) => (res.ok ? '' : `HTTP ${res.status}`), (cause) => String(cause?.message ?? cause))
                .then(_done)

const _FIELDS = 'input, textarea, select, [contenteditable=true], [tabindex]'

const _reveal = (name: string) => {
        const found = document.querySelector<HTMLElement>(`[data-part=form] [data-part=form-field][data-name="${CSS.escape(name)}"]`)
        const field = found?.matches(_FIELDS) ? found : found?.querySelector<HTMLElement>(_FIELDS)
        found?.scrollIntoView({ block: 'center' })
        field?.focus({ preventScroll: true })
}

export const DEVICES = { post: (detail: any) => void _post(detail), reveal: (name: string) => _reveal(name) }
