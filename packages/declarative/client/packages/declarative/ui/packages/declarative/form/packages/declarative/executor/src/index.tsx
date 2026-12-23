import { patch } from '@ai-ax/client-share'

export { Form } from '@ai-ax/client-ui-form-executor-dom'

const _post = ({ path, body }: { path: string; body: object }) =>
        fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(
                (res) => patch(res.ok ? { sending: false, sent: true, draft: {} } : { sending: false, sent: false }, true),
                () => patch({ sending: false, sent: false }, true),
        )

export const DEVICES = { post: (detail: any) => void _post(detail) }
