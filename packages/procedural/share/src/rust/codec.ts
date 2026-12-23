const _NULL = 0
const _TRUE = 1
const _FALSE = 2
const _WHOLE = 4
const _REF = 5
const _REAL = 7
const _ZERO = 8
const _LIST = 10
const _MAP = 11
const _BLOB = 12
const _TEXT = 13

const _SHORT = 48

const _isPlain = (value: object) => {
        const base = Object.getPrototypeOf(value)
        return base === null || Object.getPrototypeOf(base) === null
}

export const createWriter = () => {
        const _coder = new TextEncoder()
        let _held: any[] | null = null
        let _bytes = new Uint8Array(65536)
        let _view = new DataView(_bytes.buffer)
        let _at = 0
        const _room = (size: number) => {
                if (_at + size <= _bytes.length) return
                const old = _bytes
                _bytes = new Uint8Array(Math.max(old.length * 2, _at + size))
                _view = new DataView(_bytes.buffer)
                _bytes.set(old.subarray(0, _at))
        }
        const _size = (value: number) => {
                if (value >= 128) _high(Math.floor(value / 128))
                _bytes[_at++] = value % 128
        }
        const _high = (value: number) => {
                if (value >= 128) _high(Math.floor(value / 128))
                _bytes[_at++] = (value % 128) | 128
        }
        const _plain = (text: string, kind: number) => {
                const from = _at
                _size(text.length * 2 + kind)
                for (let at = 0; at < text.length; at++) {
                        const code = text.charCodeAt(at)
                        if (code > 127) return ((_at = from), false)
                        _bytes[_at++] = code
                }
                return true
        }
        const _blob = (bytes: Uint8Array, kind: number) => {
                _room(bytes.length + 9)
                _size(bytes.length * 2 + kind)
                _bytes.set(bytes, _at)
                _at += bytes.length
        }
        const _text = (text: string, kind: number) => {
                _room(text.length + 9)
                if (text.length <= _SHORT && _plain(text, kind)) return
                _blob(_coder.encode(text), kind)
        }
        const _num = (value: number) => {
                if (value === 0 || value === 1) return _size(_ZERO + value)
                const isWhole = (value | 0) === value
                _size(isWhole ? _WHOLE : _REAL)
                if (isWhole) _view.setInt32(_at, value)
                if (!isWhole) _view.setFloat64(_at, value)
                _at += isWhole ? 4 : 8
        }
        const _map = (value: any) => {
                const keys = Object.keys(value).filter((key) => value[key] !== undefined)
                _size(_MAP)
                _size(keys.length)
                keys.forEach((key) => (_text(key, 0), _write(value[key])))
        }
        const _hold = (value: any) => {
                _size(_REF)
                _text(`#${_held!.push(value) - 1}`, 0)
        }
        const _write = (value: any): void => {
                _room(16)
                if (_held && typeof value === 'function') return _hold(value)
                if (typeof value === 'string') return _text(value, _TEXT)
                if (typeof value === 'number' && Number.isFinite(value)) return _num(value)
                if (typeof value === 'boolean') return _size(value ? _TRUE : _FALSE)
                if (typeof value === 'bigint') return _num(Number(value))
                if (value === null || typeof value !== 'object') return _size(_NULL)
                if (value instanceof Uint8Array) return _blob(value, _BLOB)
                if (!Array.isArray(value) && _held && !_isPlain(value)) return _hold(value)
                if (typeof value.toJSON === 'function') return _write(value.toJSON())
                if (!Array.isArray(value)) return _map(value)
                _size(_LIST)
                _size(value.length)
                for (let at = 0; at < value.length; at++) _write(value[at])
        }
        return (value: any, held: any[] | null = null): Uint8Array => {
                _at = 0
                _held = held
                _write(value)
                return _bytes.subarray(0, _at)
        }
}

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
                if (size <= _SHORT) for (let at = _at; at < end && _bytes[at] < 128; at++) out += String.fromCharCode(_bytes[at])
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
                if (kind >= _BLOB) return kind % 2 ? _text((kind - _TEXT) / 2) : _blob((kind - _BLOB) / 2)
                if (kind === _LIST) return _list()
                if (kind === _MAP) return _map()
                if (kind === _WHOLE) return _view(4).getInt32(0)
                if (kind === _REF) return _held?.[Number(_text(_size() / 2).slice(1))]
                if (kind === _REAL) return _view(8).getFloat64(0)
                if (kind >= _ZERO) return kind - _ZERO
                return kind === _NULL ? null : kind === _TRUE
        }
        return (bytes: Uint8Array, held: any[] | null = null): any => {
                _bytes = bytes
                _at = 0
                _held = held
                return _read()
        }
}
