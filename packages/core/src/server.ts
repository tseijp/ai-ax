import { YServer } from 'y-partyserver'
import { actions, bind, init } from './action'
export class AiaxServer extends YServer {
        wrap = (run: () => Promise<any>) => run()
        call = init(this.document, (run) => this.wrap(run))
        async onAct(_request: Request) {}
        async onRequest(request: Request): Promise<Response> {
                bind(this.document)
                if (request.method !== 'POST') return new Response('Not Found', { status: 404 })
                const { name, input } = (await request.json()) as { name: string; input: any }
                if (actions.get(name)?.side === 'client') return Response.json({ ok: true, result: await this.call(name, input) })
                await this.onAct(request)
                return Response.json({ ok: true, result: await this.wrap(() => this.call(name, input)) })
        }
}
