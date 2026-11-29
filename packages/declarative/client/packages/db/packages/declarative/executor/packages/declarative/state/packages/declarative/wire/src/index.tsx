import type { Event, Input } from '@ai-ax/client-db-share'

export const createWire = (send: Input['send']) => {
        const _sent: object[] = []
        const _open: Event[] = []
        let _queue: Promise<any> = Promise.resolve()
        return {
                send(op: Event) {
                        const done = _queue.then(() => (_sent.push(op), send(op))).finally(() => void _open.splice(_open.indexOf(op), 1))
                        _open.push(op)
                        _queue = done.catch(() => {})
                        return done
                },
                open: () => [..._open],
                idle: () => _queue,
                sent: () => _sent.splice(0),
        }
}
