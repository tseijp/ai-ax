import { TRASH } from '@ai-ax/share'
import { ancestors, basename, parentOf, relOf } from '@ai-ax/server-ui-drive-share'
import type { Entry, Stat } from '@ai-ax/server-ui-drive-share'

const _unique = (name: string, taken: Set<string>, count = 0): string => {
        const dot = name.lastIndexOf('.')
        const [stem, ext] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, '']
        const made = count === 0 ? name : `${stem}(${count})${ext}`
        return taken.has(made) ? _unique(name, taken, count + 1) : made
}

export const find = ({ entries }: Stat, id: string) => entries.find((entry) => entry.id === id)

export const under = ({ entries }: Stat, id: string) => entries.filter((entry) => entry.id === id || entry.id.startsWith(`${id}/`))

export const freeName = ({ entries }: Stat, name: string, parent: string, isTrashed = false) => _unique(name, new Set(entries.filter((entry) => entry.parent === parent && !!entry.trashed === isTrashed).map((entry) => entry.name)))

export const moved = (entry: Entry, from: string, to: string): Entry => {
        const id = to + entry.id.slice(from.length)
        const { trashed, ...rest } = entry
        return { ...rest, id, name: basename(relOf(id)), parent: parentOf(relOf(id)), ...(id.startsWith(`${TRASH}/`) ? { trashed: true } : {}) }
}

export const missing = (stat: Stat, id: string) => ancestors(id).filter((dir) => !find(stat, dir))

export const repinned = ({ pins }: Stat, from: string, to: string | null) => pins.flatMap((pin) => (pin !== from && !pin.startsWith(`${from}/`) ? [pin] : to === null || to.startsWith(`${TRASH}/`) ? [] : [to + pin.slice(from.length)]))
