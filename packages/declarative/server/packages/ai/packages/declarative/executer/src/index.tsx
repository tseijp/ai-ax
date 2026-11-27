import { branch, decode, keep, resolve } from '@ai-ax/share'
import { OPS } from '@ai-ax/server-ai-share'
import { createClaude } from '@ai-ax/server-ai-executer-claude'
import { createSandbox } from '@ai-ax/server-ai-executer-sandbox'
import type { Devices } from '@ai-ax/server-ai-share'

export const createExecuter = () => {
        const _claude = createClaude()
        const _sandbox = createSandbox()
        const _trace: any[][] = []
        const _CODES: Record<string, (args: any, devices: Devices) => any> = {
                mint: async ([path], devices) => {
                        const token = devices.mint ? await devices.mint(path) : ''
                        return { token, isDenied: !!devices.mint && !token }
                },
                post: ([body, turns], devices) => _claude.post(body, turns, devices),
                load: ([path], devices) => devices.read?.(path) ?? null,
                bound: ([source, service]) => _sandbox.isBound(source, service),
                spawn: ([job, source, timeout], devices) => _sandbox.spawn(job, source, timeout, devices),
                unless: () => undefined,
                if: () => undefined,
                jump: () => undefined,
                say: (value) => value,
                fail: (parts) => Promise.reject(new Error(parts.join(''))),
        }
        return {
                async run(bytes: Uint8Array, devices: Devices) {
                        const codes = decode(bytes)
                        const regs: any[] = []
                        for (let pc = 0; pc < codes.length; pc++) {
                                const [op, , p2, p3, p4] = codes[pc]
                                const args = resolve(p4, regs)
                                const next = branch(OPS[op], p2, args, regs[0])
                                _trace.push([pc, OPS[op], p2, p3])
                                if (next >= 0) pc = next - 1
                                if (next >= 0) continue
                                keep(regs, p3, await _CODES[OPS[op]](args, devices))
                        }
                        return regs[0]
                },
                trace: () => _trace.splice(0),
        }
}
