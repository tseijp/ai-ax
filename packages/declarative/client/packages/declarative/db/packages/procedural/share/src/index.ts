import wasm from '#client-db-share.wasm'
import { createCompiler } from '@ai-ax/client-share'

export const COMPILER = createCompiler(wasm)

export { GUTTER, SQUARE } from './const.ts'
export type * from './types.ts'
