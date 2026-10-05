import { YServer } from 'y-partyserver'
import { SHELL } from './const'
import type { Ai, Config, Saved } from './types'
const ALARM_MS = 70000
interface FileInput {
        path?: string
        mode?: string
        folder?: string
}
export class Server extends YServer {
        static options = { hibernate: true }
        static callbackOptions = { debounceWait: 60000, debounceMaxWait: 60000 }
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
                const { own, load } = this.conf()
                const site = want ? ((await own?.({ env: this.env, sub: this.name, path: want })) ?? '') : ''
                const path = site ? want : ''
                const isSame = path === this.path
                const buf = isSame || !path ? null : await load?.({ ...this.peer(), path, site })
                const saving = isSame ? null : this.onSave()
                this.wire()
                this.document.transact(() => {
                        if (!isSame) this.ai.restore(buf, SHELL)
                        Object.entries({ ...state, file: path }).forEach(([k, v]) => this.document.getMap<any>('tree').set(k, v))
                }, 'load')
                if (!isSame) this.ai.history().clear()
                this.path = path
                this.site = site
                await this.ctx.storage.put('path', path)
                await saving
                return path === '' ? 'file closed' : `opened ${path}`
        }
        async arm(ms: number) {
                const at = await this.ctx.storage.getAlarm()
                if (at !== null && at <= Date.now() + ms) return
                await this.ctx.storage.setAlarm(Date.now() + ms)
        }
        async onStart() {
                this.wire()
                await super.onStart()
                if (!this.conf().save) return
                this.document.on('update', () => void this.arm(ALARM_MS))
        }
        async onLoad() {
                this.wire()
                await this.seat(((await this.ctx.storage.get('path')) as string) ?? '')
        }
        async onSave() {
                const save = this.conf().save
                if (!save || !this.path) return
                this.wire()
                await save(this.peer(), this.ai.snapshot())
        }
        async onAlarm() {
                await this.onSave()
        }
        async onClose(conn: any, code: number, reason: string, wasClean: boolean) {
                await super.onClose(conn, code, reason, wasClean)
                await this.onSave()
        }
        async onRequest(request: Request): Promise<Response> {
                this.wire()
                if (request.method !== 'POST') return new Response('Not Found', { status: 404 })
                const { name, input } = (await request.json()) as { name: string; input: any }
                if (this.ai.actions.get(name)?.side === 'client') return Response.json({ ok: true, result: await this.call(name, input) })
                return Response.json({ ok: true, result: await this.wrap(() => this.call(name, input)) })
        }
}
