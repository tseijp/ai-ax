import { SIDE } from '@ai-ax/core-share'

export const sideOf = (sides: Record<string, string>, name: string) => SIDE[sides[name] ?? 'both'] ?? 0

export const hopsOf = (sides: number[]) => sides.filter((side, at) => side !== 0 && sides.slice(0, at).reverse().find((found) => found !== 0) !== side).length
