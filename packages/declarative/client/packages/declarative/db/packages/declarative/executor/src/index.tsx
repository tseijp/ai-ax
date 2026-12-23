import { COMPILER } from '@ai-ax/client-db-share'
import { createState } from '@ai-ax/client-db-executor-state'
import type { Event, Input, State } from '@ai-ax/client-db-share'

export { Cells, Editor, Heads, Letters, Menu, Numbers, Rich, Select, Text, Tool, View, format, useGrid } from '@ai-ax/client-db-executor-dom'

export type { Field, Spot } from '@ai-ax/client-db-executor-dom'

export const createExecutor = (input: Input) => {
        const _state = createState(input)
        const _trace: any[][] = []
        let _isDebug = false
        const _CODES: Record<string, (...args: any[]) => void> = {
                state: (patch: Partial<State>) => _state.patch(patch),
                send: (op: Event, key: string | null, value: any) => _state.send(op, key, value),
                clip: (text: string) => void globalThis.navigator?.clipboard?.writeText(text),
        }
        return {
                run(bytes: Uint8Array) {
                        const rows = COMPILER.explain(bytes)
                        if (_isDebug) _trace.push(...rows)
                        rows.forEach(([, op, ...args]) => _CODES[op](...args))
                        return rows.length
                },
                snap: _state.snap,
                subscribe: _state.subscribe,
                idle: _state.idle,
                sent: _state.sent,
                debug: (isOn: boolean) => void (_isDebug = isOn),
                trace: () => _trace.splice(0),
        }
}
