import * as Y from 'yjs'
import type { Clock } from './types.ts'

export const clockOf = (doc: Y.Doc): Clock => [doc.clientID, Y.getState(doc.store, doc.clientID)]

export const reached = (doc: Y.Doc, [client, clock]: Clock) =>
        new Promise<void>((done) => {
                const check = () => void (Y.getState(doc.store, client) >= clock && (doc.off('afterTransaction', check), done()))
                doc.on('afterTransaction', check)
                check()
        })
