import { bind, decode } from '@ai-ax/share'
import { OPS } from '@ai-ax/core-share'
import { isAny, isKey, isKeys, isNone, isPair } from '@ai-ax/core-compiler-parse-check'
import type { Code } from '@ai-ax/share'

const _SHAPES: Record<string, (p4: any) => boolean> = {
        say: isAny,
        set: isPair,
        del: isKey,
        wipe: isKey,
        dev: isPair,
        unless: isNone,
        dump: isKeys,
        load: isAny,
}

const _check = (code: Code, addr: number): Code => {
        const name = OPS[code[0]]
        if (!name) throw new Error(`unknown opcode: ${code[0]} at ${addr}`)
        if (!_SHAPES[name](code[4])) throw new Error(`invalid ${name}.p4 at ${addr}`)
        return code
}

export const parse = (code: Uint8Array, input: Record<string, any>): Code[] => decode(bind(code, input)).map(_check)
