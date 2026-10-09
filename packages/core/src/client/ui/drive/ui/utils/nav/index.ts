import * as drive from '../../../model'
import { isDrive } from '../url'
import { links, pageTitles, zones } from '../../const'
import type { NavLink } from '../../types'
export const linkOf = (l: NavLink): NavLink => ({ ...links[l.id], ...l })
export const treeOf = (l: NavLink, self: string): string => {
        if (l.id === '') return drive.tree.home
        if (l.kids || l.id === self) return drive.tree.files
        return ''
}
export const dropOf = (l: NavLink): { drop?: string; from?: string } => {
        if (l.id === '') return { drop: '' }
        if (l.id === 'trash') return { drop: drive.trash, from: zones }
        return {}
}
const found = (all: NavLink[], mode: string): NavLink | undefined => {
        for (const l of all) {
                if (l.id === mode) return l
                const kid = l.kids?.find((k) => k.id === mode)
                if (kid) return kid
        }
        return undefined
}
export const kindsOf = (all: NavLink[], mode: string): string[] => {
        if (mode === '' || !isDrive(mode)) return []
        const l = found(all, mode)
        if (!l) return []
        return l.kids ? l.kids.map((k) => k.id) : [l.id]
}
export const titleOf = (all: NavLink[], mode: string): string => {
        const l = found(all, mode)
        if (l) return l.title ?? linkOf(l).label ?? ''
        return pageTitles[mode] ?? ''
}
