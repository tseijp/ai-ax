import { SLOT, explain } from '@ai-ax/share'
import { compile, grow, learning, next, prepare, prepared, print, q, space } from '@ai-ax/test-compiler'
import { createExecuter, hashOf } from '@ai-ax/test-executer'
import { databaseOf, serviceOf } from '@ai-ax/test-node'
import { OPS, baseOf, isMain, worldOf } from '@ai-ax/test-share'
import { createAsks } from './asks.ts'
import { bucketOf } from './bucket.ts'
import { createClock } from './clock.ts'
import type { Given } from '@ai-ax/test-node'
import type { Out, Region, Report, Statement, Step, World } from '@ai-ax/test-share'

export interface Input {
        send: (request: any[]) => any
        title?: string
        from?: string
        trace?: (step: Step) => void
}

interface Layer {
        world: World
        statements: Record<string, Statement>
}

const _EPOCH = 1767225600000

const _start = ({ world, statements }: Layer, { send, title = '', from = './sim.ts', trace }: Input) => {
        const _executer = createExecuter()
        const _steps: Step[] = []
        const _dims: Record<string, number> = {}
        const now = () => _EPOCH + Math.round(_executer.now() * 1000)
        const _clock = createClock(now, baseOf)
        const _ASKS = createAsks({ cap: world.cap, send, within: _clock.within, drop: _clock.drop, parked: _executer.parked })
        let _tail: Promise<any> = Promise.resolve()
        const _drive = async (first: Out): Promise<Out> => {
                let out = first
                while (out.ask) out = _executer.resume(await _ASKS[out.ask[0]](...out.ask.slice(1)))
                return out
        }
        const _woken = (): Step[] => _clock.overdue().map((id) => id.split('#')[0]).filter((node) => isMain(node) && !!_executer.facts().alive[node]).flatMap((node): Step[] => [['flushing', node], ['landing', node]])
        const _run = async (found: Step): Promise<any> => {
                trace?.(found)
                const { ret, then } = await _drive(_executer.start(compile(found, world, _executer.facts(), statements), _steps.length))
                let out = ret
                for (const more of then) out = (await _run(more)) ?? out
                for (const more of found[0] === 'clock' ? _woken() : []) await _run(more)
                for (const id of found[0] === 'clock' ? _clock.overdue() : []) _clock.fire(id)
                return out
        }
        const _line = (job: () => Promise<any>) => {
                const out = _tail.then(job)
                _tail = out.then(() => null, () => null)
                return out
        }
        const _quiet = (found: Step) => _line(() => _run(found))
        const step = (found: Step): Promise<any> => _line(() => (_steps.push(found), _run(found)))
        const _on = (kind: string) => (...args: any[]) => step([kind, ...args])
        return {
                step,
                now,
                tick: _on('tick'),
                fail: _on('fail'),
                hold: _on('hold'),
                release: _on('release'),
                copy: _on('copy'),
                paste: _on('paste'),
                note: _on('note'),
                mark: _on('mark'),
                check: _on('check'),
                node: (name: string, kind: string) => ({
                        name,
                        kind,
                        boot: () => step(['boot', name, kind]),
                        kill: () => step(['kill', name]),
                        send: (payload: any, mode = '') => step(mode ? ['send', name, payload, mode] : ['send', name, payload]),
                        recv: () => step(['recv', name]),
                        feed: (payload: any) => step(['send', name, payload]).then(() => step(['recv', name])),
                        flushing: () => step(['flushing', name]),
                        landing: () => step(['landing', name]),
                        flush: () => step(['flushing', name]).then(() => step(['landing', name])),
                        audit: () => step(['audit', name]),
                        ask: (payload: any) => step(['ask', name, payload]),
                }),
                async explore({ seed, turns = 40 }: { seed: number; turns?: number }): Promise<Region> {
                        const region = space(world, seed, turns)
                        for (const name of [`use:${region.use}`, `event:${region.event}`, `bulk:${region.bulk}`, `text:${region.text}`]) _dims[name] = 1
                        for (let at = 0; at <= turns; at++) {
                                for (const found of next(world, region, at, _executer.facts())) await step(found)
                                for (let round = 0; round < 96 && learning(world, region, _executer.facts()).length > 0; round++) for (const found of learning(world, region, _executer.facts())) await _quiet(found)
                                for (let round = 0; at === 0 && round < 48 && grow(world, region, _executer.facts(), round).length > 0; round++) for (const found of grow(world, region, _executer.facts(), round)) await step(found)
                        }
                        return region
                },
                async done(): Promise<Report> {
                        await _tail
                        const found = _executer.close(world.cost)
                        const fails = found.fails.map((fail) => ({ ...fail, known: fail.known || (world.known[fail.note] ?? ''), step: _steps[fail.at - 1] }))
                        const axes = Object.fromEntries(Object.keys(found.axes).map((axis) => [axis, { ...found.axes[axis], fail: fails.filter((fail) => fail.axis === axis && !fail.known).length, known: fails.filter((fail) => fail.axis === axis && !!fail.known).length }]))
                        return { title, steps: _steps.length, ...found, axes, regions: { ...found.regions, ..._dims }, fails }
                },
                serve: _executer.serve,
                facts: () => _executer.facts(),
                bucket: (store: string, id: string) => bucketOf(_executer.serve, store, id),
                sums: _executer.sums,
                hash: hashOf,
                explain: (found: Step) => explain(compile(found, world, _executer.facts(), statements), OPS),
                script: () => print(_steps, title, from),
                scope: _clock.scope,
                pause: _ASKS.pause,
                within: _clock.within,
                fire: _clock.fire,
                tame: _clock.tame,
        }
}

export const test = (given: any = {}) => {
        let _layer: Layer = { world: worldOf(given), statements: prepared }
        const self = {
                layer: () => _layer,
                listing: () => Object.fromEntries(Object.keys(_layer.statements).map((name) => [name, explain(_layer.statements[name].code, OPS)])),
                start: (input: Input) => _start(_layer, input),
                extend(...others: { layer: () => Layer }[]) {
                        _layer = others.map((other) => other.layer()).reduce((found, more) => ({ world: { ...found.world, ...more.world, kinds: { ...found.world.kinds, ...more.world.kinds } }, statements: { ...found.statements, ...more.statements } }), _layer)
                        return self
                },
                prepare(name: string, params: string[], build: (q: any, $: any) => any[]) {
                        _layer = { ..._layer, statements: { ..._layer.statements, [name]: prepare(params, build(q, SLOT)) } }
                        return self
                },
        }
        return self
}

export const service = (given: Given) => serviceOf(test, given)

export const database = (product: any, given: any = {}) => databaseOf(test, product, given)

export { hashOf }

export { shape } from './shape.ts'

export type { Fail, Form, Kind, Outcome, Region, Report, Step, World } from '@ai-ax/test-share'
