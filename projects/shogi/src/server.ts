import { YServer } from 'y-partyserver'
import { init, serve } from 'aiax/src/index'
import { bind } from './utils/shogi'
export class PartyServer extends YServer {
        doc = bind(this.document)
        call = init(this.document)
        onRequest = (request: Request) => {
                bind(this.document)
                return serve(request, this.call)
        }
}
