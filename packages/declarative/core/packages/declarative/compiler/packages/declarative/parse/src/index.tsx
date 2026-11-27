import { assemble } from '@ai-ax/share'
import { OPS } from '@ai-ax/core-share'
import { isAny, isCond, isKey, isKeys, isNone, isPair } from '@ai-ax/core-compiler-parse-check'
import type { Code, Item } from '@ai-ax/share'

const _SHAPES: Record<string, (p4: any) => boolean> = {
        say: isAny,
        set: isPair,
        del: isKey,
        wipe: isKey,
        dev: isPair,
        unless: isNone,
        dump: isKeys,
        load: isAny,
        if: isCond,
        jump: isNone,
}

const _check = (code: Code, addr: number): Code => {
        const name = OPS[code[0]]
        if (!name) throw new Error(`unknown opcode: ${code[0]} at ${addr}`)
        if (!_SHAPES[name](code[4])) throw new Error(`invalid ${name}.p4 at ${addr}`)
        return code
}

export const parse = (items: Item[]): Code[] => assemble(items).map(_check)
