import { BLOB, DEEP, FALSE, LIST, MAP, NULL, REAL, REF, SHORT, TEXT, TRUE, WHOLE, WIDE, ZERO } from './const.ts'

const _isPlain = (value: object) => {
        const base = Object.getPrototypeOf(value)
        return base === null || Object.getPrototypeOf(base) === null
}

const _START = 65536

const _KEPT = 1 << 20

export const createWriter = () => {
        const _coder = new TextEncoder()
        let _held: any[] | null = null
        let _bytes = new Uint8Array(_START)
        let _view = new DataView(_bytes.buffer)
        let _at = 0
        let _deep = 0
        const _room = (size: number) => {
                if (_at + size <= _bytes.length) return
                const _old = _bytes
                _bytes = new Uint8Array(Math.max(_old.length * 2, _at + size))
                _view = new DataView(_bytes.buffer)
                _bytes.set(_old.subarray(0, _at))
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
                const _from = _at
                _size(text.length * 2 + kind)
                for (let at = 0; at < text.length; at++) {
                        const _code = text.charCodeAt(at)
                        if (_code > 127) return ((_at = _from), false)
                        _bytes[_at++] = _code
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
                if (text.length <= SHORT && _plain(text, kind)) return
                _blob(_coder.encode(text), kind)
        }
        const _num = (value: number) => {
                if (value === 0 || value === 1) return _size(ZERO + value)
                const _isWhole = (value | 0) === value
                _size(_isWhole ? WHOLE : REAL)
                if (_isWhole) _view.setInt32(_at, value)
                if (!_isWhole) _view.setFloat64(_at, value)
                _at += _isWhole ? 4 : 8
        }
        const _map = (value: any) => {
                const _keys = Object.keys(value).filter((key) => value[key] !== undefined)
                _size(MAP)
                _size(_keys.length)
                _keys.forEach((key) => (_text(key, 0), _write(value[key])))
        }
        const _list = (value: any[]) => {
                _size(LIST)
                _size(value.length)
                for (let at = 0; at < value.length; at++) _write(value[at])
        }
        const _hold = (value: any) => {
                _size(REF)
                _text(`#${_held!.push(value) - 1}`, 0)
        }
        const _write = (value: any): void => {
                _room(16)
                if (_held && (typeof value === 'function' || (typeof value === 'string' && value.length > WIDE))) return _hold(value)
                if (typeof value === 'string') return _text(value, TEXT)
                if (typeof value === 'number' && Number.isFinite(value)) return _num(value)
                if (typeof value === 'boolean') return _size(value ? TRUE : FALSE)
                if (typeof value === 'bigint') return _num(Number(value))
                if (value === null || typeof value !== 'object') return _size(NULL)
                if (value instanceof Uint8Array) return _blob(value, BLOB)
                if (!Array.isArray(value) && _held && !_isPlain(value)) return _hold(value)
                if (typeof value.toJSON === 'function') return _write(value.toJSON())
                if (_deep >= DEEP) return _size(NULL)
                _deep++
                if (Array.isArray(value)) _list(value)
                if (!Array.isArray(value)) _map(value)
                _deep--
        }
        return (value: any, held: any[] | null = null): Uint8Array => {
                if (_bytes.length > _KEPT) _view = new DataView((_bytes = new Uint8Array(_START)).buffer)
                _at = 0
                _deep = 0
                _held = held
                _write(value)
                return _bytes.subarray(0, _at)
        }
}
