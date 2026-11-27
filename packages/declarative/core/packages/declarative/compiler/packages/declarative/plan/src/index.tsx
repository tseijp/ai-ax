import { JUMPS, OP, SIDE } from '@ai-ax/core-share'
import { locked } from '@ai-ax/core-compiler-plan-lock'
import { hopsOf, sideOf } from '@ai-ax/core-compiler-plan-side'
import type { Code } from '@ai-ax/share'

const _OPS = { dev: OP.dev, hold: OP.hold, free: OP.free, jumps: JUMPS }

export const plan = (codes: Code[], sides: Record<string, string>): Code[] => locked(codes.map(([op, p1, p2, p3, p4]): Code => [op, p1, p2, p3, p4, op === OP.dev ? sideOf(sides, p4[0]) : 0]), SIDE.server, _OPS)

export const hops = (codes: Code[]) => hopsOf(codes.map((code) => code[5]))
