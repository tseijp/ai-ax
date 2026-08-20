import { ALIAS, connect as link, onLeave } from 'ai-ax/src/client'
import { setAtom } from '../core/share/atom'
import { gameAtom } from '../core/chat'
import { read, observe } from '../core/tree'
export { ALIAS, onLeave }
export const connect = (room = '', path = '') => {
        const linked = link({ room, path })
        observe(() => setAtom(gameAtom, read()))
        setAtom(gameAtom, read())
        return linked
}
