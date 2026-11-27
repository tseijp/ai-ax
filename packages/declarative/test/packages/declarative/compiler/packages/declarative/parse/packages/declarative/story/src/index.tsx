import { intOf, pickOf, roll } from '@ai-ax/test-compiler-share'
import { formsOf, kindOf, ownerOf, payloadOf } from '@ai-ax/test-compiler-parse-share'
import type { Facts, Region, Step, World } from '@ai-ax/test-share'

interface Ctx {
        world: World
        region: Region
        facts: Facts
        at: number
}

type Use = (ctx: Ctx, node: string) => Step[]

const _all = (region: Region) => Object.values(region.nodes).flat()

const _draw = ({ region, at }: Ctx, salt: string) => roll(region.seed, at, salt)

const _flush = (node: string): Step[] => [['flushing', node], ['landing', node]]

const _feed = ({ world, region, facts }: Ctx, node: string, at: number, want = ''): Step[] => {
        const payload = payloadOf(world, region, facts, kindOf(region, node), at, want)
        return payload ? [['send', node, payload], ['recv', node]] : []
}

const _awake = ({ world, region, facts }: Ctx, nodes: string[]): Step[] => {
        const wanted = [...new Set(nodes.flatMap((node) => [ownerOf(world, region, node), node]))]
        return wanted.filter((node) => !facts.alive[node]).map((node): Step => ['boot', node, kindOf(region, node)])
}

const _USES: Record<string, Use> = {
        calm: (ctx, node) => {
                const feeds = Array.from({ length: intOf(_draw(ctx, 'feeds'), 1, 3) }).flatMap((_, k) => _feed(ctx, node, ctx.at * 16 + k))
                return [..._awake(ctx, [node]), ...feeds, ...(_draw(ctx, 'flush') < 0.3 ? _flush(ownerOf(ctx.world, ctx.region, node)) : [])]
        },
        crowd: (ctx, node) => {
                const sent = _all(ctx.region).map((name, k) => _feed(ctx, name, ctx.at * 16 + k)).filter((steps) => steps.length > 0)
                return [..._awake(ctx, _all(ctx.region)), ...sent.map(([send]): Step => [...send, 'loose']), ...sent.map(([, recv]) => recv), ['settle', node], ...(_draw(ctx, 'flush') < 0.2 ? _flush(ownerOf(ctx.world, ctx.region, node)) : [])]
        },
        long: (ctx, node) => {
                const wait = _draw(ctx, 'gap') < 0.2 ? intOf(_draw(ctx, 'idle'), 600, 86400) : intOf(_draw(ctx, 'think'), 1, 120)
                return [..._awake(ctx, [node]), ..._feed(ctx, node, ctx.at * 16), ['tick', wait]]
        },
        bulk: (ctx, node) => {
                const owner = ownerOf(ctx.world, ctx.region, node)
                const cold: Step[] = _draw(ctx, 'cold') < 0.25 ? [['kill', owner], ['boot', owner, kindOf(ctx.region, owner)]] : []
                return [..._awake(ctx, [node]), ..._feed(ctx, node, ctx.at * 16, 'table'), ...(_draw(ctx, 'flush') < 0.6 ? _flush(owner) : []), ...cold]
        },
}

export const grow = (world: World, region: Region, facts: Facts, round: number): Step[] => {
        const kind = Object.keys(world.kinds).find((name) => world.kinds[name].flush !== null && region.nodes[name].length > 0) ?? ''
        const node = region.nodes[kind]?.[0] ?? ''
        const size = facts.stores[world.kinds[kind]?.store]?.bytes ?? 0
        if (!facts.alive[node] || size >= world.fill[region.bulk]) return []
        const payload = payloadOf(world, { ...region, text: 'lengthy' }, facts, kind, 100000 + round, 'table')
        return payload ? [['send', node, payload], ['recv', node], ..._flush(node)] : []
}

export const learning = (world: World, region: Region, facts: Facts): Step[] =>
        Object.keys(world.kinds).flatMap((kind): Step[] => {
                const node = region.nodes[kind].find((name) => !!facts.alive[name])
                return node && formsOf(world, facts, kind).some((form) => !form.state) ? [['learn', node]] : []
        })

export const story = (world: World, region: Region, at: number, facts: Facts): Step[] => {
        const ctx = { world, region, facts, at }
        if (at === 0) return Object.keys(world.kinds).flatMap((kind) => region.nodes[kind].map((node): Step => ['boot', node, kind]))
        return _USES[region.use](ctx, pickOf(_draw(ctx, 'node'), _all(region)))
}
