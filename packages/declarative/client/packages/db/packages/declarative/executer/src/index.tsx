import { decode } from '@ai-ax/share'
import { OPS } from '@ai-ax/client-db-share'
import { createState } from '@ai-ax/client-db-executer-state'
import type { Event, Input, State } from '@ai-ax/client-db-share'

export { View } from '@ai-ax/client-db-executer-dom'

export const createExecuter = (input: Input) => {
        const _state = createState(input)
        const _trace: any[][] = []
        let _isDebug = false
        const _CODES: Record<string, (p4: any) => void> = {
                state: (patch: Partial<State>) => _state.patch(patch),
                send: ([op, key]: [Event, string | null]) => _state.send(op, key),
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
