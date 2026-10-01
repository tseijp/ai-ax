import { YServer } from 'y-partyserver'
import * as Y from 'yjs'
import { PATH_HEADER, SUB_HEADER } from './const'
import type { Ai, Config, Grant } from './types'
const ALARM_MS = 70000
export class Server extends YServer {
        static options = { hibernate: true }
        static callbackOptions = { debounceWait: 60000, debounceMaxWait: 60000 }
        declare env: any
        declare ctx: any
        ai: Ai = null as any
        sub = ''
        path = ''
        grant: Grant | null = null
        queue: Promise<any> = Promise.resolve()
        hook = (run: () => Promise<any>) => run()
        wire = () => this.ai.open(this.document, (run: () => Promise<any>) => this.wrap(run))
        wrap = (run: () => Promise<any>) => {
                const grant = this.grant
                this.grant = null
                const exec = async () => {
                        const peer = { env: this.env, room: this.name, ...(grant ?? (await this.owner())) }
                        this.wire()
                        this.ai.override('peer', () => peer)
                        return this.hook(run)
                }
                this.queue = this.queue.then(exec, exec)
                return this.queue
        }
        call = (name: string, input?: any) => (this.wire(), this.ai.call(name, input))
        conf(): Config {
                return this.ai?.config ?? {}
        }
        isLobby(): boolean {
                const lobby = this.conf().lobby
                return !!lobby && this.name === lobby
        }
        saved(grant: Grant) {
                return { env: this.env, sub: grant.sub, path: grant.path, room: this.name }
        }
        grantOf(request: Request): Grant {
                return {
                        sub: request.headers.get(SUB_HEADER) ?? '',
                        path: decodeURIComponent(request.headers.get(PATH_HEADER) ?? ''),
                }
        }
        async owner(): Promise<Grant> {
                for (const conn of this.getConnections()) {
                        const state = (conn as any).state
                        if (state?.sub) return state
                }
                if (this.sub) return { sub: this.sub, path: this.path }
                return ((await this.ctx.storage.get('owner')) as Grant) ?? { sub: '', path: '' }
        }
        async remember(sub: string, path: string) {
                this.sub = sub || this.sub
                this.path = path || this.path
                if (sub) await this.ctx.storage.put('owner', { sub, path })
        }
        async onAct(grant: Grant, _request?: Request) {
                this.grant = grant
                await this.remember(grant.sub, grant.path)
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
                this.document.on('update', () => {
                        if (!this.isLobby()) void this.arm(ALARM_MS)
                })
        }
        async onConnect(conn: any, ctx: any) {
                const { sub, path } = this.grantOf(ctx.request)
                conn.setState({ sub, path })
                await this.remember(sub, path)
                return super.onConnect(conn, ctx)
        }
        async onLoad() {
                this.wire()
                const load = this.conf().load
                if (!load || this.isLobby()) return
                const buf = await load(this.saved(await this.owner()))
                if (buf && buf.byteLength) Y.applyUpdate(this.document, new Uint8Array(buf), 'load')
        }
        async onSave() {
                const save = this.conf().save
                if (!save || this.isLobby()) return
                const grant = await this.owner()
                if (!grant.sub) return
                this.wire()
                await save(this.saved(grant), this.ai.snapshot())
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
                await this.onAct(this.grantOf(request), request)
                return Response.json({ ok: true, result: await this.wrap(() => this.call(name, input)) })
        }
}
