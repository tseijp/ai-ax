import { decode } from '@ai-ax/share'
import { OPS } from '@ai-ax/server-ai-share'
import { createClaude } from '@ai-ax/server-ai-executer-claude'
import { createSandbox } from '@ai-ax/server-ai-executer-sandbox'
import { fill } from '@ai-ax/server-ai-executer-share'
import type { Devices } from '@ai-ax/server-ai-share'

export const createExecuter = () => {
        const _claude = createClaude()
        const _sandbox = createSandbox()
        const _trace: any[][] = []
        const _CODES: Record<string, (p4: any, p1: number, acc: any, devices: Devices) => any> = {
                mint: (path, _, __, devices) => devices.mint?.(path) ?? '',
                post: (body, turns, acc, devices) => _claude.post(fill(body, acc), turns, devices),
                load: (path, _, __, devices) => devices.read?.(path) ?? null,
                spawn: (job, timeout, acc, devices) => _sandbox.spawn(job, acc, timeout, devices),
                say: (_, __, acc) => acc,
        }
        return {
                async run(bytes: Uint8Array, devices: Devices) {
                        const codes = decode(bytes)
                        let acc: any = null
                        for (let pc = 0; pc < codes.length; pc++) {
                                const [op, p1, , , p4] = codes[pc]
                                acc = await _CODES[OPS[op]](p4, p1, acc, devices)
                                _trace.push([pc, OPS[op], p1])
                        }
                        return acc
                },
                trace: () => _trace.splice(0),
        }
}
