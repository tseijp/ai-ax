import type { Input } from '@ai-ax/client-db-share'

export const createWire = (send: Input['send']) => {
        const _sent: object[] = []
        let _queue: Promise<any> = Promise.resolve()
        return {
                send(op: object) {
                        const done = _queue.then(() => (_sent.push(op), send(op)))
                        _queue = done.catch(() => {})
                        return done
                },
                idle: () => _queue,
                sent: () => _sent.splice(0),
        }
}
