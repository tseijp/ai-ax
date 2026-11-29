import { decode } from '@ai-ax/share'
import { OPS } from '@ai-ax/client-db-share'
import { createState } from '@ai-ax/client-db-executor-state'
import type { Event, Input, State } from '@ai-ax/client-db-share'

export { Cells, Editor, Heads, Letters, Menu, Numbers, Select, Text, View, useGrid } from '@ai-ax/client-db-executor-dom'

export type { Field, Spot } from '@ai-ax/client-db-executor-dom'

export const createExecutor = (input: Input) => {
        const _state = createState(input)
        const _trace: any[][] = []
        let _isDebug = false
        const _CODES: Record<string, (p4: any) => void> = {
                state: (patch: Partial<State>) => _state.patch(patch),
                send: ([op, key, value]: [Event, string | null, any]) => _state.send(op, key, value),
                clip: (text: string) => void globalThis.navigator?.clipboard?.writeText(text),
                after: (patch: Partial<State>) => void _state.idle().then(() => _state.patch(patch)),
        }
        return {
                run(bytes: Uint8Array) {
                        const codes = decode(bytes)
                        if (_isDebug) codes.forEach(([op, ...operands], addr) => _trace.push([addr, OPS[op], ...operands]))
                        codes.forEach(([op, , , , p4]) => _CODES[OPS[op]](p4))
                        return codes.length
                },
                snap: _state.snap,
                subscribe: _state.subscribe,
                idle: _state.idle,
                sent: _state.sent,
                debug: (isOn: boolean) => void (_isDebug = isOn),
                trace: () => _trace.splice(0),
        }
}
