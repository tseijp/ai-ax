import { atom, setAtom, useAtomValue } from '../../../utils/react'
import type { ChatConfig } from '../../types'
const menuAtom = atom('')
// @TODO REMOVE config and configure function
export const config: ChatConfig = {
        send: async () => '',
        stream: { parse: () => [], send: async () => [] },
        icon: '',
        path: '',
        headers: {},
        hello: () => ({ greet: '', title: '', desc: '', prompts: [] }),
        commands: () => [],
        hints: () => [],
        menu: {
                useOpen: () => useAtomValue(menuAtom),
                flip: (id) => (e) => {
                        e.stopPropagation()
                        setAtom(menuAtom, menuAtom.value === id ? '' : id)
                },
                close: () => setAtom(menuAtom, ''),
        },
}
export const configure = (next: Partial<ChatConfig>) => void Object.assign(config, next)
