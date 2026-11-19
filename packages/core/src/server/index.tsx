import * as Y from 'yjs'
import { YServer } from 'y-partyserver'
import { SHELL } from '../utils/const'
import type { Ai, Config, Saved } from 'ai-ax'
interface FileInput {
        path?: string
        mode?: string
        folder?: string
}
export class Server extends YServer {
        static options = { hibernate: true }
        declare env: any
        declare ctx: any
        ai: Ai = null as any
        path = ''
        site = ''
        queue: Promise<any> = Promise.resolve()
        hook = (run: () => Promise<any>) => run()
        wire = () => this.ai.open(this.document, (run: () => Promise<any>) => this.wrap(run))
        peer = (): Saved => ({ env: this.env, room: this.name, sub: this.name, path: this.path, site: this.site })
        file = ({ path = '', mode = '', folder = '' }: FileInput = {}) => this.seat(path, { mode, folder })
        wrap = (run: () => Promise<any>) => {
                const exec = () => {
                        this.wire()
                        this.ai.override('peer', this.peer)
                        this.ai.override('set_file', this.file)
                        return this.hook(run)
                }
                this.queue = this.queue.then(exec, exec)
                return this.queue
        }
        call = (name: string, input?: any) => (this.wire(), this.ai.call(name, input))
        conf(): Config {
                return this.ai?.config ?? {}
        }
        async seat(want: string, state: Record<string, string> = {}) {
                const { own, load, save } = this.conf()
                const site = want ? ((await own?.({ env: this.env, sub: this.name, path: want })) ?? '') : ''
                const path = site ? want : ''
                const isSame = path === this.path
                const buf = isSame || !path ? null : await load?.({ ...this.peer(), path, site })
                this.wire()
                const flush = !isSame && save && this.path ? save(this.peer(), this.ai.snapshot()) : null
                this.document.transact(() => {
                        if (!isSame) this.ai.restore(buf, SHELL)
                        Object.entries({ ...state, file: path }).forEach(([k, v]) => this.document.getMap<any>('tree').set(k, v))
                }, 'load')
                if (!isSame) this.ai.history().clear()
                this.path = path
                this.site = site
                await flush
                return path === '' ? 'file closed' : `opened ${path}`
        }
        async onStart() {
                await super.onStart()
                this.wire()
        }
        async onLoad() {
                const got = await this.ctx.storage.get(['doc', 'path', 'site'])
                this.path = got.get('path') ?? ''
                this.site = got.get('site') ?? ''
                if (got.get('doc')) Y.applyUpdate(this.document, got.get('doc'))
        }
        async onSave() {
                const { save } = this.conf()
                this.wire()
                const at = this.peer()
                const buf = save && this.path ? this.ai.snapshot() : null
                await this.ctx.storage.put({ doc: Y.encodeStateAsUpdate(this.document), path: this.path, site: this.site })
                if (buf) await save!(at, buf)
        }
        async onRequest(request: Request): Promise<Response> {
                this.wire()
                if (request.method !== 'POST') return new Response('Not Found', { status: 404 })
                const { name, input } = (await request.json()) as { name: string; input: any }
                if (this.ai.actions.get(name)?.side === 'client') return Response.json({ ok: true, result: await this.call(name, input) })
                return Response.json({ ok: true, result: await this.wrap(() => this.call(name, input)) })
        }
}
