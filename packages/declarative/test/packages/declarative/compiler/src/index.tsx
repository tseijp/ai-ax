import { assemble, bind, encode } from '@ai-ax/share'
import { grow, kinds, learning, nodeOf, parse, space, storm, story, tail } from '@ai-ax/test-compiler-parse'
import { plans, q } from '@ai-ax/test-compiler-plan'
import { print } from '@ai-ax/test-compiler-share'
import type { Item } from '@ai-ax/share'
import type { Facts, Region, Statement, Step, World } from '@ai-ax/test-share'

export const prepared: Record<string, Statement> = Object.fromEntries(Object.keys(plans).map((kind) => [kind, { params: [], code: encode(plans[kind]) }]))

export const prepare = (params: string[], items: Item[]): Statement => ({ params, code: encode(assemble(items)) })

export const compile = ([kind, ...args]: Step, world: World, facts: Facts, statements: Record<string, Statement>): Uint8Array => {
        const found = statements[kind]
        if (!found) throw new Error(`unknown step: ${kind}`)
        if (kinds.includes(kind)) return bind(found.code, parse([kind, ...args], world, facts))
        const base = found.params[0] === 'node' ? nodeOf(world, facts, args[0]) : {}
        return bind(found.code, { ...base, ...Object.fromEntries(found.params.map((name, at) => [name, args[at] ?? null])) })
}

const _once = (steps: Step[], facts: Facts): Step[] => {
        const up = new Set(Object.keys(facts.alive))
        const isKept = ([kind, node]: Step) => {
                const isTwice = kind === 'boot' && up.has(node)
                if (kind === 'kill') up.delete(node)
                if (kind === 'boot') up.add(node)
                return !isTwice
        }
        return steps.filter(isKept)
}

export const next = (world: World, region: Region, at: number, facts: Facts): Step[] => {
        if (at >= region.turns) return _once(tail(world, region, facts), facts)
        return _once([...storm(world, region, at, facts), ...story(world, region, at, facts)], facts)
}

export { grow, learning, print, q, space }
