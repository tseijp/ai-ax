import { YServer } from 'y-partyserver'

export class Server extends YServer {
        static options = { hibernate: true }
        static callbackOptions = { debounceWait: 28125, debounceMaxWait: 56250 }
        declare env: any
        declare ctx: any
        ai: any = null
        node: any = null
        queue: Promise<any> = Promise.resolve()
        devices(): Record<string, (payload: any, node: any) => any> {
                return {}
        }
        wire() {
                if (this.node) return this.node
                this.node = this.ai.node({ doc: this.document, side: 'server', id: `s:${this.name}` })
                Object.entries(this.devices()).forEach(([name, handler]) => this.node.attach(name, handler))
                return this.node
        }
        line(job: () => Promise<any>) {
                const done = this.queue.then(job, job)
                this.queue = done.catch(() => {})
                return done
        }
        call(name: string, input?: any) {
                return this.line(() => this.wire().call(name, input))
        }
        execute(bytes: Uint8Array) {
                return this.line(() => this.wire().run(bytes))
        }
        flush() {
                return this.ai.layer().statements.save ? this.call('save') : Promise.resolve()
        }
        async onStart() {
                await super.onStart()
                this.wire()
                if (this.ai.layer().statements.open) await this.call('open')
        }
        async onSave() {
                await this.flush()
        }
        async onClose(connection: any, code: number, reason: string, wasClean: boolean) {
                await super.onClose(connection, code, reason, wasClean)
                if ([...this.getConnections()].length === 0) await this.flush()
        }
        async onRequest(request: Request): Promise<Response> {
                if (request.method !== 'POST') return new Response('Not Found', { status: 404 })
                const { name, input } = (await request.json()) as { name: string; input: any }
                return this.call(name, input).then(
                        (result) => Response.json({ ok: true, result: result ?? null }),
                        (error) => Response.json({ ok: false, error: String(error?.message ?? error) }),
                )
        }
}
