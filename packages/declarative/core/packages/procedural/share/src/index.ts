import { ins } from '@ai-ax/share'
import type { Code } from '@ai-ax/share'

export const OPS = ['say', 'set', 'del', 'wipe', 'dev', 'unless', 'dump', 'load']

export const OP: Record<string, number> = Object.fromEntries(OPS.map((name, at) => [name, at]))

export const SIDES = ['both', 'server', 'client']

export const SIDE: Record<string, number> = Object.fromEntries(SIDES.map((name, at) => [name, at]))

export const rebase = (codes: Code[], shift: number): Code[] => codes.map(([op, p1, p2, p3, p4, p5]) => (op === OP.unless ? ins(op, p4, p1, p2 + shift, p3, p5) : [op, p1, p2, p3, p4, p5]))

export interface Statement {
        text: string
        code: Uint8Array
}

export interface Layer {
        state: Record<string, any>
        config: Record<string, any>
        statements: Record<string, Statement>
        inputs: Record<string, any>
        sides: Record<string, string>
}

export interface NodeInput {
        doc: any
        side: string
        id: string
}
