import type { Entry } from '../../types'
import type { Kind } from '../../types'
const none: Kind = { icon: '', color: '' }
export const marks = (path?: string, own = true) => ({ 'data-drop': path, 'data-drop-mark': own ? path : undefined })
export const targetOf = (e: Entry) => (e.kind.startsWith('folder') && !e.trashed ? e.id : undefined)
export const kindOf = (own: Record<string, Kind>, e: Entry): Kind => own[e.kind] ?? own.file ?? none
export const iconOf = (own: Record<string, Kind>, e: Entry, as = e.kind): string => (own[as] ?? own.file ?? none).icon
export const kindMenu = (own: Record<string, Kind>) =>
        Object.entries(own)
                .filter(([, k]) => k.label)
                .map(([id, k]) => ({ id, label: k.label!, icon: k.icon, color: k.color }))
