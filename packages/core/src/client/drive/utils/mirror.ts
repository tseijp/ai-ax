import { ancestors, entryOf, idOf } from './path'
import type { Entry, Obj } from '../types'
export const rows = (ai: any): Entry[] => ai.scan('files/')
export const mirrorFile = (ai: any, o: Obj): Entry => {
        const e = entryOf(o, ai[`files/${idOf(o)}`])
        ai[`files/${e.id}`] = e
        ancestors(e.id).forEach((dir) => {
                if (!ai[`files/${dir}`]) ai[`files/${dir}`] = entryOf({ path: `${dir}/`, size: 0, date: o.date })
        })
        return e
}
