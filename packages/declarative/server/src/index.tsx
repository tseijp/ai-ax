import { YServer } from 'y-partyserver'
import { TREE, TRUST, trustOf } from '@ai-ax/share'

const _OPEN = 1

const _LOST = 1011

const _PUT = 4.5

const _SECOND = 1.6

const _WAIT = Math.round((_PUT / _SECOND) * 1000)

export class Server extends YServer {
        static options = { hibernate: true }
        static callbackOptions = { debounceWait: _WAIT, debounceMaxWait: _WAIT * 10 }
        declare env: any
        declare ctx: any
        ai: any = null
        node: any = null
        ready: Promise<any> | null = null
        isKept = true
        queue: Promise<any> = Promise.resolve()
        machines(): Record<string, (payload: any, node: any) => any> {
                return {}
        }
        live(): any[] {
                return [...this.getConnections()].filter((it: any) => it.readyState === _OPEN)
        }
        wire() {
                if (this.node) return this.node
                this.node = this.ai.node({ doc: this.document, side: 'server', id: `s:${this.name}`, isAlone: () => this.live().length === 0 })
                Object.entries(this.machines()).forEach(([name, handler]) => this.node.attach(name, handler))
                return this.node
        }
        line(job: () => Promise<any>) {
                const done = this.queue.then(job, job)
                this.queue = done.catch(() => {})
                return done
        }
        async keep() {
                if (this.isKept) return
                this.isKept = true
                await this.wire().call('keep')
        }
        watch() {
                this.document.getMap(TREE).observe(() => {
                        if (this.isKept) this.line(() => this.keep()).catch(() => {})
                        this.isKept = false
                })
        }
        call(name: string, input?: any) {
                return this.line(async () => {
                        const out = await this.wire().call(name, input)
                        await this.keep()
                        return out
                })
        }
        inner(name: string, input?: any): Promise<any> {
                const allow: string[] = this.ai.settings.allow ?? []
                return allow.includes(name) ? this.wire().call(name, input) : Promise.reject(new Error(`not allowed: ${name}`))
        }
        trust(): Promise<string> {
                return trustOf(this.ai.settings.secret?.(this.env) ?? this.env.AUTH_SECRET)
        }
        execute(bytes: Uint8Array) {
                return this.line(() => this.wire().run(bytes))
        }
        flush() {
                return this.ai.layer().statements.save ? this.call('save') : Promise.resolve()
        }
        // @NOTE 開けないまま接続を残すと、受信できなかった入力を client は再送しない。切断すると、reconnect した時に全て受信できる
        shut(error: Error) {
                this.live().forEach((it) => it.close(_LOST, 'not open'))
                throw error
        }
        // @NOTE デッドループさせない: onStart の中で setAlarm、setTimeout、setInterval を呼ばない (Durable Object を起動し続けて高額請求になってしまうので)
        async onStart() {
                await (this.ready ??= super.onStart())
                this.wire()
                if (this.ai.layer().statements.open) await this.call('open').catch((error) => this.shut(error))
                if (this.ai.layer().statements.keep) this.watch()
        }
        async onSave() {
                await this.flush()
        }
        async onClose(connection: any, code: number, reason: string, wasClean: boolean) {
                await super.onClose(connection, code, reason, wasClean)
                const live = this.live()
                if (!live.some((it) => it.id === connection.id)) this.node?.leave(connection.id)
                if (live.length === 0) await this.flush()
        }
        async onRequest(request: Request): Promise<Response> {
                if (request.method !== 'POST') return new Response('Not Found', { status: 404 })
                const { name, input } = (await request.json()) as { name: string; input: any }
                const done = request.headers.get(TRUST) === (await this.trust()) ? this.call(name, input) : this.inner(name, input)
                return done.then(
                        (result) => Response.json({ ok: true, result: result ?? null }),
                        (error) => Response.json({ ok: false, error: String(error?.message ?? error) }),
                )
        }
}

export { configure } from '@ai-ax/share'

export { createBook } from './book.ts'
