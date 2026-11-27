import { intOf, pickOf, roll } from '@ai-ax/test-compiler-share'
import { payloadOf } from '@ai-ax/test-compiler-parse-share'
import type { Facts, Region, Step, World } from '@ai-ax/test-share'

interface Ctx {
        world: World
        region: Region
        facts: Facts
        at: number
        node: string
        kind: string
        store: string
}

type Event = (ctx: Ctx) => Step[]

const _SPOTS = [0.3, 0.6, 0.9]

const _FAULTS = ['get', 'put', 'put.after']

const _MODES = ['arrive', 'lose']

const _draw = ({ region, at }: Ctx, salt: string) => roll(region.seed, at, salt)

const _flush = (node: string): Step[] => [['flushing', node], ['landing', node]]

const _feed = ({ world, region, facts, kind, at }: Ctx, node: string, k: number): Step[] => {
        const payload = payloadOf(world, region, facts, kind, at * 16 + 8 + k)
        return payload ? [['send', node, payload], ['recv', node]] : []
}

const _reboot = ({ node, kind }: Ctx): Step[] => [['kill', node], ['boot', node, kind]]

const _RIVALS: Event[] = [
        (ctx) => [..._feed(ctx, `${ctx.kind}9`, 1), ..._feed(ctx, ctx.node, 2), ['hold', ctx.store, 'put', ''], ['flushing', ctx.node], ..._flush(`${ctx.kind}9`), ['release', 'arrive'], ['landing', ctx.node]],
        (ctx) => [..._feed(ctx, `${ctx.kind}9`, 1), ..._flush(`${ctx.kind}9`), ..._feed(ctx, ctx.node, 2), ..._flush(ctx.node)],
        (ctx) => [..._feed(ctx, ctx.node, 1), ..._flush(ctx.node), ..._feed(ctx, `${ctx.kind}9`, 2), ..._flush(`${ctx.kind}9`), ..._feed(ctx, ctx.node, 3), ..._flush(ctx.node)],
]

const _EVENTS: Record<string, Event> = {
        none: () => [],
        crash: (ctx) => [..._feed(ctx, ctx.node, 0), ['hold', ctx.store, 'put', ''], ['flushing', ctx.node], ['kill', ctx.node], ['release', pickOf(_draw(ctx, 'mode'), _MODES)], ['boot', ctx.node, ctx.kind]],
        fault: (ctx) => [['fail', ctx.store, pickOf(_draw(ctx, 'fault'), _FAULTS), intOf(_draw(ctx, 'nth'), 0, 2), ''], ..._feed(ctx, ctx.node, 0), ..._flush(ctx.node), ..._feed(ctx, ctx.node, 1), ..._flush(ctx.node), ..._reboot(ctx)],
        rival: (ctx) => (ctx.world.rivals ? [['boot', `${ctx.kind}9`, ctx.kind], ...pickOf(_draw(ctx, 'rival'), _RIVALS)(ctx), ['kill', `${ctx.kind}9`], ..._reboot(ctx)] : _EVENTS.restart(ctx)),
        restart: (ctx) => [..._feed(ctx, ctx.node, 0), ..._reboot(ctx)],
}

const _target = (world: World, region: Region, facts: Facts, at: number): Ctx | null => {
        const kind = Object.keys(world.kinds).find((name) => world.kinds[name].flush !== null && region.nodes[name].length > 0)
        return kind ? { world, region, facts, at, kind, node: region.nodes[kind][0], store: world.kinds[kind].store } : null
}

export const storm = (world: World, region: Region, at: number, facts: Facts): Step[] => {
        const ctx = _target(world, region, facts, at)
        const isSpot = _SPOTS.some((part) => 1 + Math.floor((region.turns - 1) * part) === at)
        if (!ctx || !isSpot) return []
        return [...(facts.alive[ctx.node] ? [] : ([['boot', ctx.node, ctx.kind]] as Step[])), ..._EVENTS[region.event](ctx)]
}

export const tail = (world: World, region: Region, facts: Facts): Step[] => {
        const ctx = _target(world, region, facts, region.turns)
        if (!ctx) return []
        return [...(facts.alive[ctx.node] ? [] : ([['boot', ctx.node, ctx.kind]] as Step[])), ..._flush(ctx.node), ['audit', ctx.node], ..._reboot(ctx), ['audit', ctx.node]]
}
