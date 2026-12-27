import core from '#core-compiler.wasm'
import { createEngine } from '@ai-ax/share'
import type { Item } from './types.ts'

export { SLOT } from '@ai-ax/share'

export { QUERY } from './query.ts'

export { check, shapeOf } from './check.ts'

export type { Item, Layer, Statement } from './types.ts'

const _KIND = { explain: 1, cost: 2, ops: 3, bind: 4 }

const _engine = createEngine(core)

export const OPS: string[] = _engine.ask(_KIND.ops, [])

export const compile = (items: Item[], sides: Record<string, string>): Uint8Array => _engine.compile([items, sides])

export const explain = (bytes: Uint8Array): any[][] => _engine.ask(_KIND.explain, [bytes])

export const bind = (bytes: Uint8Array, input: Record<string, any>): Uint8Array => _engine.ask(_KIND.bind, [bytes, input])

export const cost = (bytes: Uint8Array): number => _engine.ask(_KIND.cost, [bytes])
