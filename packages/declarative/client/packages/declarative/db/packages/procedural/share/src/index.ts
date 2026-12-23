import wasm from '#client-db'
import { createCompiler } from '@ai-ax/client-share'

export const COMPILER = createCompiler(wasm)

export * from './const.ts'

export * from './rich.ts'

export type * from './types.ts'
