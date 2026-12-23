import { BLOB, LIST, MAP, NULL, REAL, REF, SHORT, TEXT, TRUE, WHOLE, ZERO } from './const.ts'

export const createReader = () => {
        const _coder = new TextDecoder()
        let _bytes = new Uint8Array(0)
        let _at = 0
        let _held: any[] | null = null
        const _size = () => {
                let value = 0
                let byte = 128
                while (byte > 127) {
                        byte = _bytes[_at++]
                        value = value * 128 + (byte & 127)
                }
                return value
        }
        const _view = (size: number) => ((_at += size), new DataView(_bytes.buffer, _bytes.byteOffset + _at - size, size))
        const _text = (size: number) => {
                const end = _at + size
                let out = ''
                if (size <= SHORT) for (let at = _at; at < end && _bytes[at] < 128; at++) out += String.fromCharCode(_bytes[at])
                if (out.length < size) out = _coder.decode(_bytes.subarray(_at, end))
                _at = end
                return out
        }
        const _blob = (size: number) => _bytes.slice(_at, (_at += size))
        const _list = () => {
                const out = new Array(_size())
                for (let at = 0; at < out.length; at++) out[at] = _read()
                return out
        }
        const _map = () => {
                const out: any = {}
                for (let left = _size(); left > 0; left--) out[_text(_size() / 2)] = _read()
                return out
        }
        const _read = (): any => {
                const kind = _size()
                if (kind >= BLOB) return kind % 2 ? _text((kind - TEXT) / 2) : _blob((kind - BLOB) / 2)
                if (kind === LIST) return _list()
                if (kind === MAP) return _map()
                if (kind === WHOLE) return _view(4).getInt32(0)
                if (kind === REF) return _held?.[Number(_text(_size() / 2).slice(1))]
                if (kind === REAL) return _view(8).getFloat64(0)
                if (kind >= ZERO) return kind - ZERO
                return kind === NULL ? null : kind === TRUE
        }
        return (bytes: Uint8Array, held: any[] | null = null): any => {
                _bytes = bytes
                _at = 0
                _held = held
                return _read()
        }
}
