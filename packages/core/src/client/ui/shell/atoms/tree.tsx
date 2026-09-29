import { Row } from './row'
import { isFolder, treeOf } from '../../drive/tree'
import type { ReactNode } from 'react'
import type { Entry } from '../../drive/types'
export interface TreeProps {
        files: Entry[]
        parent: string
        depth: number
        expand: string[]
        active: string
        kinds: Record<string, { icon: string; color: string }>
        fold: (id: string) => (e: any) => void
        enter: (id: string) => (e: any) => void
        file?: (e: Entry) => (ev: any) => void
        open: (e: Entry) => (ev: any) => void
        menu: (e: Entry) => ReactNode
        rclick: (e: Entry) => (ev: any) => void
        drag: (id: string, zone?: string) => any
}
export const DriveTree = (props: TreeProps): any => {
        const { files, parent, depth, expand, active, kinds, fold, enter, file, open, menu, rclick, drag } = props
        return (
                <>
                        {treeOf(files, parent).map((f) => {
                                const icon = (kinds[f.kind] ?? kinds.file).icon
                                if (!isFolder(f))
                                        return (
                                                <Row key={f.id} depth={depth} icon={icon} label={f.name} drop={f.parent} click={file ? file(f) : enter(f.parent)} dclick={open(f)} rclick={rclick(f)} dragRef={drag(f.id, 'tree')}>
                                                        {menu(f)}
                                                </Row>
                                        )
                                return (
                                        <div key={f.id}>
                                                <Row depth={depth} on={active === f.id} open={expand.includes(f.id)} turn={fold(f.id)} icon={kinds.folder.icon} label={f.name} drop={f.id} mark={f.id} click={enter(f.id)} rclick={rclick(f)} dragRef={drag(f.id, 'tree')}>
                                                        {menu(f)}
                                                </Row>
                                                {expand.includes(f.id) && <DriveTree {...props} parent={f.id} depth={depth + 1} />}
                                        </div>
                                )
                        })}
                </>
        )
}
