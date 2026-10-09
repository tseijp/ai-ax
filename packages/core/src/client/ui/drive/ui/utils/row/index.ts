import { kinds } from '../../const'
import type { Entry } from '../../../types'
import type { Kind } from '../../types'
export const marks = (path?: string, own = true) => ({ 'data-drop': path, 'data-drop-mark': own ? path : undefined })
export const targetOf = (e: Entry) => (e.kind.startsWith('folder') && !e.trashed ? e.id : undefined)
export const kindOf = (own: Record<string, Kind> | undefined, e: Entry): Kind => ({ ...kinds, ...own })[e.kind] ?? kinds.file
export const iconOf = (own: Record<string, Kind> | undefined, e: Entry, as = e.kind): string => (({ ...kinds, ...own })[as] ?? kinds.file).icon
export const kindMenu = (own: Record<string, Kind> | undefined) =>
        Object.entries({ ...kinds, ...own })
                .filter(([, k]) => k.label)
                .map(([id, k]) => ({ id, label: k.label!, icon: k.icon, color: k.color }))
