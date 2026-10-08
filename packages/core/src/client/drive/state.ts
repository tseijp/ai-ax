import type { Entry } from './types'
export const togglePin = ({ id }: { id: string }, ai: any): string => {
        const e = ai[`files/${id}`] as Entry | undefined
        if (!e) return `not found: ${id}`
        ai[`files/${id}`] = { ...e, pinned: !e.pinned }
        return `${e.name} pinned: ${!e.pinned}`
}
export const setMode = ({ mode }: { mode: string }, ai: any): string => {
        ai.tx(() => {
                ai.mode = mode
                ai.folder = ''
                ai.picked = ''
        })
        return `mode: ${mode === '' ? 'home' : mode}`
}
export const openFolder = ({ path }: { path: string }, ai: any): string => {
        ai.tx(() => {
                ai.mode = ''
                ai.folder = path
                ai.picked = ''
        })
        return path === '' ? 'opened root' : `opened ${path}`
}
export const selectFile = ({ id }: { id: string }, ai: any): string => {
        ai.picked = id
        return id === '' ? 'selection cleared' : `selected ${id}`
}
export const setDisplay = ({ display }: { display: string }, ai: any): string => {
        ai.display = display
        return `display: ${display}`
}
export const filterFiles = ({ chip, value }: { chip: string; value: string }, ai: any): string => {
        ai.filters = { ...ai.filters, [chip]: value }
        return `${chip}: ${value === '' ? '(cleared)' : value}`
}
export const searchFiles = ({ query }: { query: string }, ai: any): string => {
        ai.query = query
        return `search: ${query || '(cleared)'}`
}
export const toggleTree = ({ path }: { path: string }, ai: any): string => {
        const next = ai.expand.includes(path) ? ai.expand.filter((n: string) => n !== path) : [...ai.expand, path]
        ai.expand = next
        return `${path} expanded: ${next.includes(path)}`
}
export const toggleBar = (_input: any, ai: any): string => {
        ai.bar = !ai.bar
        return `left bar: ${ai.bar ? 'shown' : 'hidden'}`
}
export const toggleBand = (_input: any, ai: any): string => {
        ai.band = !ai.band
        return `band: ${ai.band ? 'shown' : 'hidden'}`
}
export const setShellMenu = ({ id }: { id: string }, ai: any): string => {
        ai.shellMenu = id
        return id === '' ? 'shell menu closed' : `shell menu: ${id}`
}
export const undo = (_input: any, ai: any): string => (ai.history().undo() ? 'undone' : 'nothing to undo')
export const redo = (_input: any, ai: any): string => (ai.history().redo() ? 'redone' : 'nothing to redo')
