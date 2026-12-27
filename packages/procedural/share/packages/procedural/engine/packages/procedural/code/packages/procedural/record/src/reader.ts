import { BLOB, LIST, MAP, NULL, REAL, REF, SHORT, TEXT, TRUE, WHOLE, ZERO } from './const.ts'

export const createReader = () => {
        const _coder = new TextDecoder()
        let _bytes = new Uint8Array(0)
        let _at = 0
        let _held: any[] | null = null
        const _size = () => {
                let _value = 0
                let _byte = 128
                while (_byte > 127) {
                        _byte = _bytes[_at++]
                        _value = _value * 128 + (_byte & 127)
                }
                return _value
        }
        const _view = (size: number) => ((_at += size), new DataView(_bytes.buffer, _bytes.byteOffset + _at - size, size))
        const _text = (size: number) => {
                const _end = _at + size
                let _out = ''
                if (size <= SHORT) for (let at = _at; at < _end && _bytes[at] < 128; at++) _out += String.fromCharCode(_bytes[at])
                if (_out.length < size) _out = _coder.decode(_bytes.subarray(_at, _end))
                _at = _end
                return _out
        }
        const _blob = (size: number) => _bytes.slice(_at, (_at += size))
        const _list = () => {
                const _out = new Array(_size())
                for (let at = 0; at < _out.length; at++) _out[at] = _read()
                return _out
        }
        const _map = () => {
                const _out: any = {}
                for (let left = _size(); left > 0; left--) _out[_text(_size() / 2)] = _read()
                return _out
        }
        const _read = (): any => {
                const _kind = _size()
                if (_kind >= BLOB) return _kind % 2 ? _text((_kind - TEXT) / 2) : _blob((_kind - BLOB) / 2)
                if (_kind === LIST) return _list()
                if (_kind === MAP) return _map()
                if (_kind === WHOLE) return _view(4).getInt32(0)
                if (_kind === REF) return _held?.[Number(_text(_size() / 2).slice(1))]
                if (_kind === REAL) return _view(8).getFloat64(0)
                if (_kind >= ZERO) return _kind - ZERO
                return _kind === NULL ? null : _kind === TRUE
        }
        return (bytes: Uint8Array, held: any[] | null = null): any => {
                _bytes = bytes
                _at = 0
                _held = held
                return _read()
        }
}
