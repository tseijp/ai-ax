import { YServer } from 'y-partyserver'
import wasm from 'wa-sqlite/dist/wa-sqlite-async.wasm'
import { createDb, r2Store } from 'ai-ax/server/db'
import { clockOf } from 'ai-ax/share'

const HIDDEN = '.ax'

export class DbServer extends YServer {
        static options = { hibernate: true }
        static callbackOptions = { debounceWait: 28125, debounceMaxWait: 56250 }
        declare env: any
        db = createDb({ wasm, store: r2Store(this.env.BUCKET, `${HIDDEN}/${this.name}`), doc: this.document })
        async onStart() {
                await super.onStart()
                await this.db.run({ type: 'open' })
                if (!this.document.getMap('view').has('pages/0')) await this.db.run({ type: 'page.add', page: 'ページ 1' })
        }
        async onSave() {
                await this.db.run({ type: 'save' })
                console.log("SAVED") // @TODO REMOVE
        }
        async onRequest(request: Request): Promise<Response> {
                const op = (await request.json()) as any
                return this.db.run(op).then(
                        (value) => Response.json({ value: value ?? null, at: clockOf(this.document) }),
                        (error) => Response.json({ error: String(error?.message ?? error), at: clockOf(this.document) }),
                )
        }
}
