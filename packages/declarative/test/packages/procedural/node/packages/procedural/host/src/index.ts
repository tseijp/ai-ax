export { envOf } from './env.ts'

const OPEN = 1

const CLOSED = 3

const _GLOBAL: any = globalThis

export interface Input {
        make: (ctx: any) => any
        name: string
        within: (job: () => any) => any
}

const _end = (): any => {
        const self: any = {
                readyState: OPEN,
                other: null,
                onmessage: null,
                onclose: null,
                kept: undefined,
                inbox: [],
                accept: () => undefined,
                addEventListener: () => undefined,
                removeEventListener: () => undefined,
                send: (data: any) => void (self.other.readyState === OPEN && (self.other.onmessage ? self.other.onmessage(data) : self.other.inbox.push(data))),
                serializeAttachment: (value: any) => void (self.kept = structuredClone(value)),
                deserializeAttachment: () => self.kept,
                listen(onmessage: (data: any) => any, onclose: (code: number) => any) {
                        Object.assign(self, { onmessage, onclose })
                        self.inbox.splice(0).forEach(onmessage)
                },
                close(code = 1000, reason = '') {
                        if (self.readyState === CLOSED) return
                        self.readyState = CLOSED
                        self.other.onclose?.(code, reason)
                },
        }
        return self
}

const _pair = function (this: any) {
        const [a, b] = [_end(), _end()]
        a.other = b
        b.other = a
        this[0] = a
        this[1] = b
}

const _answer = (real: any) =>
        function (body: any, init: any = {}) {
                const made: any = new real(init.status === 101 ? null : body, init.status === 101 ? { ...init, status: 200 } : init)
                made.webSocket = init.webSocket ?? null
                return made
        }

export const install = () => {
        if (_GLOBAL.WebSocketPair) return
        const proto = _GLOBAL.WebSocket.prototype
        const real = _GLOBAL.Response
        _GLOBAL.WebSocketPair = _pair
        Object.assign(_GLOBAL.WebSocket, { READY_STATE_CONNECTING: 0, READY_STATE_OPEN: OPEN, READY_STATE_CLOSING: 2, READY_STATE_CLOSED: CLOSED })
        proto.serializeAttachment = function (this: any, value: any) {
                this.kept = structuredClone(value)
        }
        proto.deserializeAttachment = function (this: any) {
                return this.kept
        }
        _GLOBAL.Response = Object.assign(_answer(real), { json: real.json.bind(real), error: real.error.bind(real), redirect: real.redirect.bind(real), prototype: real.prototype })
}

export const createHost = ({ make, name, within }: Input) => {
        const _sockets: { socket: any; tags: string[] }[] = []
        const _kept = new Map<string, any>()
        let _instance: any = null
        let _isUp = false
        let _ready: Promise<any> = Promise.resolve(null)
        let _gate: Promise<any> = Promise.resolve()
        let _tail: Promise<any> = Promise.resolve()
        const _live = (tag?: string) => _sockets.filter((found) => found.socket.readyState === OPEN && (!tag || found.tags.includes(tag))).map((found) => found.socket)
        const ctx = {
                id: { name, toString: () => name, equals: (other: any) => other?.name === name },
                storage: { get: async (key: string) => _kept.get(key), put: async (key: string, value: any) => void _kept.set(key, value), delete: async (key: string) => _kept.delete(key), setAlarm: async () => undefined, getAlarm: async () => null, deleteAlarm: async () => undefined },
                blockConcurrencyWhile(job: () => any) {
                        const done = _gate.then(job)
                        _gate = done.then(() => null, () => null)
                        return done
                },
                acceptWebSocket: (socket: any, tags: string[] = []) => void _sockets.push({ socket, tags }),
                getWebSockets: _live,
                getTags: (socket: any) => _sockets.find((found) => found.socket === socket)?.tags ?? [],
                waitUntil: () => undefined,
                abort: () => undefined,
        }
        const _woken = () => {
                if (_instance || !_isUp) return _ready
                _instance = make(ctx)
                _ready = Promise.resolve(within(() => _instance.fetch(new Request(`http://${name}/`))))
                return _ready
        }
        const _gated = () => new Promise((done) => setImmediate(done)).then(() => _gate)
        const _ordered = <T>(job: (instance: any) => T): Promise<Awaited<T>> => {
                const started = _tail.then(_woken).then(() => ({ done: _instance ? within(() => job(_instance)) : undefined }))
                _tail = started.then(_gated, _gated)
                return started.then((found) => found.done) as any
        }
        const sleep = () => {
                _isUp = false
                _instance = null
                _ready = Promise.resolve(null)
                _tail = Promise.resolve()
                _gate = Promise.resolve()
        }
        const start = (): Promise<Response> => {
                _isUp = true
                return _tail.then(_woken)
        }
        const idle = async (): Promise<void> => {
                const seen = _tail
                await seen
                if (seen !== _tail) return idle()
        }
        return {
                instance: () => _instance,
                sleep,
                start,
                idle,
                request: (request: Request): Promise<Response> => _ordered((instance) => instance.fetch(request)),
                message: (socket: any, data: any) => _ordered((instance) => instance.webSocketMessage(socket, data)),
                close: (socket: any, code = 1000) => _ordered((instance) => (socket.readyState === OPEN ? ((socket.readyState = CLOSED), instance.webSocketClose(socket, code, '', true)) : undefined)),
                sockets: () => _live(),
        }
}
