import * as Y from 'yjs'

export type Clock = [client: number, clock: number]

export const clockOf = (doc: Y.Doc): Clock => [doc.clientID, Y.getState(doc.store, doc.clientID)]

export const reached = (doc: Y.Doc, [client, clock]: Clock) =>
        new Promise<void>((done) => {
                const check = () => void (Y.getState(doc.store, client) >= clock && (doc.off('afterTransaction', check), done()))
                doc.on('afterTransaction', check)
                check()
        })
