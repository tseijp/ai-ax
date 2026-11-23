import type { Entry, Node } from '@ai-ax/client-ui-drive-share'

export const entriesOf = (snap: Record<string, any>, head: string): Entry[] =>
        Object.keys(snap)
                .filter((key) => key.startsWith(head))
                .map((key) => snap[key])
                .filter((entry) => entry && typeof entry === 'object' && typeof entry.id === 'string')

export const rowsOf = (entries: Entry[], expand: string[] = [], root = '', active = '', depth = 0): Node[] =>
        entries
                .filter((entry) => (entry.parent ?? '') === root && !entry.trashed)
                .sort((a, b) => Number(b.kind === 'folder') - Number(a.kind === 'folder') || a.name.localeCompare(b.name))
                .flatMap((entry) => {
                        const isFolder = entry.kind === 'folder'
                        const isOpen = isFolder && expand.includes(entry.id)
                        const node: Node = { ...entry, depth, isFolder, isOpen, isActive: entry.id === active }
                        return isOpen ? [node, ...rowsOf(entries, expand, entry.id, active, depth + 1)] : [node]
                })

export const crumbsOf = (path: string, home: string) => {
        const names = path.split('/').filter(Boolean)
        return [{ text: home, path: '' }, ...names.map((text, at) => ({ text, path: names.slice(0, at + 1).join('/') }))]
}
