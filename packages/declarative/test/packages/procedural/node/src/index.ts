import * as Y from 'yjs'
import { HIDDEN, TREE, TRUST } from '@ai-ax/share'
import { createHost, envOf, install } from '@ai-ax/test-node-host'
import { createPeer } from '@ai-ax/test-node-peer'
import { checked, databaseOf, tables } from './db.ts'
import { formsOf, kept } from './form.ts'

export interface Given {
        ai: any
        Server: any
        room?: string
        clients?: [number, number]
        devices?: Record<string, (op: any, kit: any) => any>
        remote?: (kit: any) => { fetch: (request: Request) => any; destroy?: () => any }
        world?: any
}

const START = { form: '@start', input: {} }

const SAVE = { form: '@save', input: {} }

const LIFE = ['open', 'save']

const URL = 'http://room/'

const LOST = { fetch: () => Promise.reject(new Error('unavailable binding')) }

const IMAGE = new RegExp(`/${HIDDEN.replace('.', '\\.')}/[^/]+/[01]$`)

const suffixOf = (name: string) => name.match(/['*?]$/)?.[0] ?? ''

const ordinalOf = (name: string) => Number(name.match(/(\d+)['*?]?$/)?.[1] ?? 0)

export const serviceOf = (test: (given: any) => any, given: Given) => {
        const wait = given.Server.callbackOptions ?? {}
        const idle = (wait.debounceWait ?? 2000) / 1000
        const kinds = { server: { vm: 'x', store: 'r2', load: START, flush: SAVE, volatile: true, skip: LIFE }, client: { vm: 'x', store: 'r2', to: 'server', count: given.clients ?? [1, 3], skip: LIFE } }
        const world = test({ kinds, policy: { idle, max: (wait.debounceMaxWait ?? 10000) / 1000, evict: idle + 10, lag: 4 }, cap: 20000, bulk: [4, 40, 200], fill: [0, 0, 0], rivals: false, ...given.world })
        const sim = (options: { title?: string; from?: string } = {}) => {
                const nodes = new Map<string, any>()
                const hosts = new Map<string, any>()
                const remotes = new Map<string, any>()
                const boots = new Map<string, number>()
                const sides: Record<string, string> = given.ai.layer().sides
                const serialOf = (name: string) => boots.set(name, (boots.get(name) ?? 0) + 1).get(name)! * 1000 + ordinalOf(name)
                const kitOf = (found: any) => ({ name: found.name, bucket: t.bucket(`r2${suffixOf(found.name)}`, found.id), now: t.now, hash: t.hash, pause: t.pause })
                const remoteOf = (key: string, found: any) => remotes.get(key) ?? remotes.set(key, given.remote?.({ ...kitOf(found), name: key }) ?? LOST).get(key)
                const made = (found: any, ctx: any) => {
                        const instance = new given.Server(ctx, envOf({ bucket: kitOf(found.now).bucket, remote: (key) => remoteOf(`${suffixOf(found.name)}/${key}`, found.now) }))
                        const [devices, save] = [instance.devices.bind(instance), instance.onSave.bind(instance)]
                        instance.document.clientID = 1000000 + serialOf(found.name)
                        instance.devices = () => (found.devices = devices())
                        instance.onSave = () => found.saves[found.saves.push(save()) - 1]
                        return instance
                }
                const server = (id: string, name: string) => {
                        const found = hosts.get(name) ?? hosts.set(name, { name, isUp: false, devices: {}, saves: [], now: null, host: null }).get(name)
                        found.host ??= createHost({ name: given.room ?? 'u1', make: (ctx: any) => made(found, ctx), within: (job: () => any) => t.within(found.now.id, job) })
                        Object.assign(found, { isUp: true, now: { id, name }, saves: [] })
                        return { id, name, kind: 'server', at: found }
                }
                const client = async (id: string, name: string) => {
                        const at = [...hosts.values()].find((found) => found.isUp && suffixOf(found.name) === suffixOf(name))
                        const doc = new Y.Doc()
                        const found: any = { id, name, kind: 'client', doc, at }
                        if (!at) throw new Error('no server')
                        doc.clientID = serialOf(name)
                        found.node = given.ai.node({ doc, side: 'client' })
                        Object.keys(sides).filter((device) => sides[device] === 'client').forEach((device) => found.node.attach(device, (op: any) => (given.devices?.[device] ?? (() => null))(op, kitOf(found))))
                        found.far = (await at.host.request(new Request(`${URL}?_pk=${name}`, { headers: { Upgrade: 'websocket' } }))).webSocket.other
                        found.far.listen((data: any) => (at.isUp ? at.host.message(found.far, data) : undefined), () => undefined)
                        found.peer = createPeer(Y, doc, found.far.other, (job: () => any) => t.within(id, job))
                        return found
                }
                const started = async (reply: Response) => {
                        if (reply.status >= 500) throw new Error((await reply.text()).split('\n')[0])
                        return 'ok'
                }
                const saved = async ({ at, id }: any) => {
                        await at.host.idle()
                        t.fire(id)
                        if (at.saves.length === 0) at.host.instance().onSave()
                        await Promise.all(at.saves.splice(0))
                        return 'ok'
                }
                const posted = async ({ at }: any, { form, input }: any) => {
                        const body = JSON.stringify({ name: form, input })
                        const reply = await (await at.host.request(new Request(URL, { method: 'POST', headers: { [TRUST]: await at.host.instance().trust() }, body }))).json()
                        if (!reply.ok) throw new Error(reply.error)
                        return reply.result
                }
                const apply = (found: any, payload: any) => {
                        if (found.kind === 'client') return found.node.call(payload.form, payload.input)
                        if (payload.form === START.form) return found.at.host.start().then(started)
                        return payload.form === SAVE.form ? saved(found) : posted(found, payload)
                }
                const dump = async (found: any) => {
                        await found.at.host.idle()
                        const doc = found.kind === 'client' ? found.doc : found.at.host.instance().document
                        const tree = Object.fromEntries(doc.getMap(TREE).entries())
                        const files = Object.fromEntries(Object.entries(t.sums(`r2${suffixOf(found.name)}`)).filter(([key]) => !IMAGE.test(key)))
                        return found.kind === 'client' ? { tree } : { tree, files, tables: await kept(found.at.devices, (device) => tables(device, t.hash)) }
                }
                const verify = async (found: any) => {
                        for (const name of Object.keys(found.kind === 'client' ? {} : await kept(found.at.devices, (device) => tables(device, String)))) await checked(found.at.devices[name])
                        return 'ok'
                }
                const VERBS: Record<string, (found: any, payload: any) => any> = { forms: () => formsOf(given.ai.layer()), compile: (_, { form, input }) => t.hash(Array.from(given.ai.compile(form, input))), apply, dump, verify, explain: (_, { form }) => given.ai.explain(form) }
                const kill = async (found: any) => {
                        if (!found) return
                        if (found.kind === 'server') return (Object.assign(found.at, { isUp: false }), found.at.host.sleep())
                        if (found.at.isUp) await found.at.host.close(found.far)
                        found.peer.close()
                }
                const send = async ([verb, id, ...args]: any[]) => {
                        if (verb === 'boot') return void nodes.set(id, args[0] === 'server' ? server(id, args[1]) : await client(id, args[1]))
                        if (verb === 'kill') return kill(nodes.get(id)).then(() => void nodes.delete(id))
                        return VERBS[args[1]](nodes.get(id), args[2])
                }
                const t = world.start({ send, from: './a.ts', ...options })
                install()
                t.tame()
                return t
        }
        return { world, sim }
}

export { databaseOf }
