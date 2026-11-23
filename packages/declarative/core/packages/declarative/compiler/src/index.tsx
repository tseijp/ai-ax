import { encode } from '@ai-ax/share'
import { parse } from '@ai-ax/core-compiler-parse'
import { hops, plan } from '@ai-ax/core-compiler-plan'
import { inputOf } from '@ai-ax/core-compiler-share'

export const compile = (code: Uint8Array, input: any, sides: Record<string, string>): Uint8Array => encode(plan(parse(code, inputOf(input)), sides))

export const cost = (code: Uint8Array, input: any, sides: Record<string, string>): number => hops(plan(parse(code, inputOf(input)), sides))
