export const OPEN = 1

export const CLOSED = 3

const _GLOBAL: any = globalThis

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
                        if (self.other.readyState !== OPEN) return
                        self.other.readyState = CLOSED
                        self.other.onclose?.(code, reason)
                },
        }
        return self
}

const _pair = () => {
        const [a, b] = [_end(), _end()]
        a.other = b
        b.other = a
        return { 0: a, 1: b }
}

const _answer = (real: any, [body, init = {}]: any[]) => {
        const isOpen = init.status === 101
        const made: any = new real(isOpen ? null : body, isOpen ? { ...init, status: 200 } : init)
        made.webSocket = init.webSocket ?? null
        return made
}

export const install = () => {
        if (_GLOBAL.WebSocketPair) return
        _GLOBAL.WebSocketPair = new Proxy(Object, { construct: _pair })
        _GLOBAL.Response = new Proxy(_GLOBAL.Response, { construct: _answer })
        Object.assign(_GLOBAL.WebSocket, { READY_STATE_CONNECTING: 0, READY_STATE_OPEN: OPEN, READY_STATE_CLOSING: 2, READY_STATE_CLOSED: CLOSED })
        Object.assign(_GLOBAL.WebSocket.prototype, {
                serializeAttachment(value: any) {
                        this.kept = structuredClone(value)
                },
                deserializeAttachment() {
                        return this.kept
                },
        })
}
