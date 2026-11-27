import { OP } from '@ai-ax/core-share'
import { hopsOf, sideOf } from '@ai-ax/core-compiler-plan-side'
import type { Code } from '@ai-ax/share'

export const plan = (codes: Code[], sides: Record<string, string>): Code[] => codes.map(([op, p1, p2, p3, p4]): Code => [op, p1, p2, p3, p4, op === OP.dev ? sideOf(sides, p4[0]) : 0])

export const hops = (codes: Code[]) => hopsOf(codes.map((code) => code[5]))
