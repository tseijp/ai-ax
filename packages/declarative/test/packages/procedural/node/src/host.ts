import { CLOSED, OPEN } from './pair.ts'
import { createShelf } from './shelf.ts'

export interface Input {
        make: (ctx: any) => any
        name: string
        within: (job: () => any) => any
}

export const createHost = ({ make, name, within }: Input) => {
        const _sockets: { socket: any; tags: string[] }[] = []
        const _kept = new Map<string, any>()
        let _life = 0
        let _instance: any = null
        let _isUp = false
        let _ready: Promise<any> = Promise.resolve(null)
        let _gate: Promise<any> = Promise.resolve()
        let _tail: Promise<any> = Promise.resolve()
        const _live = (tag?: string) => _sockets.filter((found) => found.socket.readyState === OPEN && (!tag || found.tags.includes(tag))).map((found) => found.socket)
        const _lived = (life: number) => () => life === _life
        const _ctxOf = () => ({
                id: { name, toString: () => name, equals: (other: any) => other?.name === name },
                storage: createShelf(_kept, _lived(++_life)),
                blockConcurrencyWhile(job: () => any) {
                        const _done = _gate.then(job)
                        _gate = _done.then(() => null, () => null)
                        return _done
                },
                acceptWebSocket: (socket: any, tags: string[] = []) => void _sockets.push({ socket, tags }),
                getWebSockets: _live,
                getTags: (socket: any) => _sockets.find((found) => found.socket === socket)?.tags ?? [],
                waitUntil: () => undefined,
                abort: () => undefined,
        })
        const _woken = () => {
                if (_instance || !_isUp) return _ready
                _instance = make(_ctxOf())
                _ready = Promise.resolve(within(() => _instance.fetch(new Request(`http://${name}/`))))
                return _ready
        }
        const _gated = () => new Promise((done) => setImmediate(done)).then(() => _gate)
        const _ordered = <T>(job: (instance: any) => T): Promise<Awaited<T>> => {
                const _started = _tail.then(_woken).then(() => ({ done: _instance ? within(() => job(_instance)) : undefined }))
                _tail = _started.then(_gated, _gated)
                return _started.then((found) => found.done) as any
        }
        const idle = async (): Promise<void> => {
                const _seen = _tail
                await _seen
                if (_seen !== _tail) return idle()
        }
        return {
                instance: () => _instance,
                sleep() {
                        _isUp = false
                        _life++
                        _instance = null
                        _ready = Promise.resolve(null)
                        _tail = Promise.resolve()
                        _gate = Promise.resolve()
                },
                start(): Promise<Response> {
                        _isUp = true
                        return _tail.then(_woken)
                },
                idle,
                request: (request: Request): Promise<Response> => _ordered((instance) => instance.fetch(request)),
                message: (socket: any, data: any) => _ordered((instance) => instance.webSocketMessage(socket, data)),
                close: (socket: any, code = 1000) => _ordered((instance) => (socket.readyState === OPEN ? ((socket.readyState = CLOSED), instance.webSocketClose(socket, code, '', true)) : undefined)),
                sockets: () => _live(),
        }
}
