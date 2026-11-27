import { isMain, probeOf, pureOf, twinOf } from '@ai-ax/test-share'
import { space } from '@ai-ax/test-compiler-parse-space'
import { grow, learning, story } from '@ai-ax/test-compiler-parse-story'
import { storm, tail } from '@ai-ax/test-compiler-parse-storm'
import { casesOf, formsOf } from '@ai-ax/test-compiler-parse-share'
import type { Facts, Step, World } from '@ai-ax/test-share'

type Shape = (args: any[], world: World, facts: Facts) => Record<string, any>

const _must = (isValid: boolean, name: string) => {
        if (!isValid) throw new Error(`invalid ${name}`)
}

export const nodeOf = (world: World, facts: Facts, node: string, given?: string): Record<string, any> => {
        const kind = given ?? facts.kinds[node] ?? ''
        const found = world.kinds[kind]
        _must(!!found && typeof node === 'string' && isMain(node), `node ${node}`)
        const owner = found.to ? (Object.keys(facts.alive).find((name) => facts.alive[name] === found.to && isMain(name)) ?? node) : node
        const home = found.to ? '' : found.store
        const names = { node, kind, owner, twin: found.twin ? twinOf(node) : '', pure: found.pure ? pureOf(node) : '', probe: probeOf(node), ref: found.pure ? pureOf(node) : found.twin ? twinOf(node) : '', ownerRef: found.to ? twinOf(owner) : found.pure ? pureOf(node) : twinOf(node), actor: found.to ? '' : node }
        const stores = { store: found.store, home, twinHome: twinOf(home), pureHome: pureOf(home), probeHome: probeOf(home), mirror: found.mirror, twinMirror: twinOf(found.mirror), homeMirror: found.to ? '' : found.mirror, twinHomeMirror: found.to ? '' : twinOf(found.mirror) }
        const flags = { hasTwin: found.twin, hasPure: found.pure, hasStore: found.store !== '', hasHome: home !== '', hasMirror: found.mirror !== '', isVolatile: found.volatile, saves: world.kinds[facts.kinds[owner] ?? kind]?.flush !== null }
        return { ...names, ...stores, ...flags, vm: found.vm, load: found.load, flush: found.flush, bootMax: found.boot, saveMax: found.save, feedMax: found.feed, now: facts.now, idle: world.policy.idle, max: world.policy.max, evict: world.policy.evict, lag: world.policy.lag }
}

const _on: Shape = ([node], world, facts) => nodeOf(world, facts, node)

const _with: Shape = ([node, payload, mode = ''], world, facts) => (_must(typeof payload?.form === 'string', 'payload.form'), { ...nodeOf(world, facts, node), payload, mode })

const _STEP: Record<string, Shape> = {
        boot: ([node, kind], world, facts) => nodeOf(world, facts, node, kind),
        kill: _on,
        send: _with,
        recv: _on,
        flushing: _on,
        landing: _on,
        audit: _on,
        settle: _on,
        ask: _with,
        learn([node], world, facts) {
                const vars = nodeOf(world, facts, node)
                const cases = casesOf(formsOf(world, facts, vars.kind))
                return { ...vars, cases, entries: cases.map((payload) => [vars.vm, payload]) }
        },
        check: ([axis, isPass, note, seen = null]) => ({ axis: String(axis), cond: [!!isPass, '=', true], note: String(note), seen }),
        tick: ([seconds]) => (_must(seconds >= 0, 'tick.seconds'), { seconds }),
        until: ([end]) => ({ end }),
        clock: ([at]) => ({ at }),
        fail: ([store, verb, nth = 0, key = '']) => (_must(typeof verb === 'string' && nth >= 0, 'fail.verb'), { store, verb, nth, key }),
        hold: ([store, verb = 'put', key = '']) => ({ store, verb, key }),
        release: ([mode = 'arrive']) => (_must(['arrive', 'lose'].includes(mode), 'release.mode'), { mode }),
        copy: ([store, name]) => ({ store, name }),
        paste: ([name, store, keys = null]) => ({ name, store, keys }),
        note: ([text]) => ({ text: String(text) }),
        mark: ([name]) => ({ name: String(name) }),
}

export const kinds = Object.keys(_STEP)

export const parse = ([kind, ...args]: Step, world: World, facts: Facts): Record<string, any> => {
        _must(Object.hasOwn(_STEP, kind), `step ${kind}`)
        return _STEP[kind](args, world, facts)
}

export { grow, learning, space, storm, story, tail }
