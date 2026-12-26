import wasm from '#client-ui-slide-share.wasm'
import { createArea, createCompiler } from '@ai-ax/client-share'

const _COMPILER = createCompiler(wasm)

export const areaOf = (name: string, devices: Record<string, (detail: any) => void>) => createArea(name, _COMPILER, devices)

export const placesOf = (items: any[], cols: number): number[][] => _COMPILER.seen('flow', null, { items, cols })
