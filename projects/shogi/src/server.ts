import { AiaxServer } from 'aiax/src/server'
import { route } from './multi/route'
export class PartyServer extends AiaxServer {
        async onRequest(request: Request) {
                return (await route(this, request)) ?? super.onRequest(request)
        }
}
