import { decode, encode } from '@ai-ax/share'
import { parse } from '@ai-ax/core-compiler-parse'
import { hops, plan } from '@ai-ax/core-compiler-plan'
import type { Item } from '@ai-ax/share'

export const compile = (items: Item[], sides: Record<string, string>): Uint8Array => encode(plan(parse(items), sides))

export const cost = (code: Uint8Array): number => hops(decode(code))
