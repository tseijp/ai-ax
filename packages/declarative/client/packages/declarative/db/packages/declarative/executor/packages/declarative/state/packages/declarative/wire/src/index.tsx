import type { Event, Input } from '@ai-ax/client-db-share'

export const createWire = (send: Input['send']) => {
        const _sent: object[] = []
        const _open: Event[] = []
        let _queue: Promise<any> = Promise.resolve()
        return {
                send(op: Event, filled: (op: Event) => Event) {
                        const _done = _queue.then(() => (_sent.push(op), send(filled(op)))).finally(() => void _open.splice(_open.indexOf(op), 1))
                        _open.push(op)
                        _queue = _done.catch(() => {})
                        return _done
                },
                open: () => [..._open],
                idle: () => _queue,
                sent: () => _sent.splice(0),
        }
}
