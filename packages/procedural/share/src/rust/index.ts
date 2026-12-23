import { createReader, createWriter } from './codec'

export const read = createReader()

export const createEngine = (wasm: WebAssembly.Module) => {
        const _core = new WebAssembly.Instance(wasm, {}).exports as any
        const _read = createReader()
        const _write = createWriter()
        const _view = (from: number, size: number) => new Uint8Array(_core.memory.buffer, from, size)
        const send = (bytes: Uint8Array) => _view(_core.input(bytes.length), bytes.length).set(bytes)
        const told = (size: number) => _view(_core.output(), size)
        const turn = (kind: number, bytes: Uint8Array, held: any[] | null = null) => {
                send(bytes)
                return _read(told(_core.turn(kind)), held)
        }
        const made = (kind: number, value: any): Uint8Array => {
                send(_write(value))
                return told(_core.turn(kind)).slice()
        }
        const ask = (kind: number, value: any, held: any[] | null = null) => turn(kind, _write(value, held), held)
        return {
                send,
                told,
                turn,
                made,
                ask,
                call: (name: string, ...args: number[]): number => _core[name](...args),
                compile(value: any): Uint8Array {
                        const found = ask(0, value)
                        if (found instanceof Uint8Array) return found
                        throw new Error(found[1])
                },
        }
}

export type Engine = ReturnType<typeof createEngine>
