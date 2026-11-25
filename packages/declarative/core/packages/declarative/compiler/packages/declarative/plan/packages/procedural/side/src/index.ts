import { SIDE } from '@ai-ax/core-share'

export const sideOf = (sides: Record<string, string>, name: string) => {
        if (!Object.hasOwn(sides, name)) throw new Error(`unknown device: ${name}`)
        return SIDE[sides[name]] ?? 0
}

export const hopsOf = (sides: number[]) => sides.filter((side, at) => side !== 0 && sides.slice(0, at).reverse().find((found) => found !== 0) !== side).length
