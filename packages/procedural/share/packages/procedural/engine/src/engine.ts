import { createReader, createWriter } from '@ai-ax/share-engine-code'

const _LARGE = 1 << 23

export const createEngine = (wasm: WebAssembly.Module) => {
        const _start = () => new WebAssembly.Instance(wasm, {}).exports as any
        const _read = createReader()
        const _write = createWriter()

        let _core = _start()
        let _isBusy = false
        const _isPure = _core.pure() === 1
        const _renew = () => {
                if (_isPure && (_isBusy || _core.memory.buffer.byteLength > _LARGE)) _core = _start()
        }
        const call = (name: string, ...args: number[]): number => {
                _isBusy = true
                const _made = _core[name](...args)
                _isBusy = false
                return _made
        }
        const _view = (from: number, size: number) => new Uint8Array(_core.memory.buffer, from, size)
        const send = (bytes: Uint8Array) => {
                _renew()
                _view(call('input', bytes.length), bytes.length).set(bytes)
        }
        const told = (size: number) => _view(call('output'), size)
        const turn = (kind: number, bytes: Uint8Array, held: any[] | null = null) => {
                send(bytes)
                const _made = _read(told(call('turn', kind)), held)
                _renew()
                return _made
        }
        const ask = (kind: number, value: any, held: any[] | null = null) => turn(kind, _write(value, held), held)
        return {
                send,
                told,
                turn,
                ask,
                call,
                made(kind: number, value: any): Uint8Array {
                        send(_write(value))
                        const _made = told(call('turn', kind)).slice()
                        _renew()
                        return _made
                },
                compile(value: any): Uint8Array {
                        const _found = ask(0, value)
                        if (_found instanceof Uint8Array) return _found
                        throw new Error(_found[1])
                },
        }
}

export type Engine = ReturnType<typeof createEngine>
