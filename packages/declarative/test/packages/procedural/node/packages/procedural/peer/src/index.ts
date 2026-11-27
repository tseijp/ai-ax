const SYNC = 0

const ASK = 0

export interface Codec {
        encodeStateVector: (doc: any) => Uint8Array
        encodeStateAsUpdate: (doc: any, vector?: Uint8Array) => Uint8Array
        applyUpdate: (doc: any, update: Uint8Array, origin?: any) => void
}

const _varint = (value: number): number[] => (value > 127 ? [(value & 127) | 128, ..._varint(Math.floor(value / 128))] : [value])

const _frame = (kind: number, bytes: Uint8Array) => {
        const head = [SYNC, kind, ..._varint(bytes.length)]
        const out = new Uint8Array(head.length + bytes.length)
        out.set(head)
        out.set(bytes, head.length)
        return out
}

const _bytes = (data: any): Uint8Array | null => {
        if (data instanceof Uint8Array) return data
        if (data instanceof ArrayBuffer) return new Uint8Array(data)
        return ArrayBuffer.isView(data) ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength) : null
}

const _body = (bytes: Uint8Array) => {
        let at = 2
        let size = 0
        for (let shift = 1; ; shift *= 128) {
                const byte = bytes[at++]
                size += (byte & 127) * shift
                if (byte < 128) break
        }
        return bytes.subarray(at, at + size)
}

export const createPeer = (codec: Codec, doc: any, socket: any, within: (job: () => any) => any) => {
        const self = {}
        const _send = (kind: number, bytes: Uint8Array) => void socket.send(_frame(kind, bytes))
        const _take = (data: any) => {
                const bytes = _bytes(data)
                if (!bytes || bytes[0] !== SYNC) return
                if (bytes[1] === ASK) return _send(1, codec.encodeStateAsUpdate(doc, _body(bytes)))
                within(() => codec.applyUpdate(doc, _body(bytes), self))
        }
        const _push = (update: Uint8Array, origin: any) => void (origin !== self && _send(2, update))
        doc.on('update', _push)
        socket.listen(_take, () => undefined)
        _send(ASK, codec.encodeStateVector(doc))
        return {
                close() {
                        doc.off('update', _push)
                        socket.close()
                },
        }
}
