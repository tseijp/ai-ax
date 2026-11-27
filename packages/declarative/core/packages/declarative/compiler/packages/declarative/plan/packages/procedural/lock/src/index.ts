import type { Code } from '@ai-ax/share'

export interface Ops {
        dev: number
        hold: number
        free: number
        jumps: number[]
}

const NESTED = ['call']

export const locked = (codes: Code[], side: number, { dev, hold, free, jumps }: Ops): Code[] => {
        const isNested = ([op, , , , p4]: Code) => op === dev && NESTED.includes(p4[0])
        const isHeld = (code: Code) => code[0] === dev && code[5] === side && !isNested(code)
        const names = [...new Set(codes.filter(isHeld).map((code) => String(code[4][0])))].sort()
        const headOf = (code: Code): Code[] => {
                if (isHeld(code)) return [[hold, 0, 0, 0, names, side]]
                return isNested(code) ? [[free, 0, 0, 0, null, 0]] : []
        }
        const heads = codes.map(headOf)
        const at = heads.reduce<number[]>((found, head, index) => [...found, found[index] + head.length + 1], [0])
        return codes.flatMap((code, index): Code[] => [...heads[index], jumps.includes(code[0]) ? [code[0], code[1], at[code[2]], code[3], code[4], code[5]] : code])
}
