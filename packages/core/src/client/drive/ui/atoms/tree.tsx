import { useClient } from '../../../share/react'
import { treeMenuOf } from '../menus'
import { useShell } from '../context'
import { iconOf } from '../utils/rows'
import { More } from './leaf'
import { Row } from './row'
import { isFolder } from '../../utils/path'
import { treeOf } from '../../utils/tree'
import type { Entry } from '../../types'
const Branch = ({ files, parent, depth }: { files: Entry[]; parent: string; depth: number }): any => {
        const { ui, spec } = useShell()
        const { mode, folder, expand } = useClient(ui.ai)
        const active = mode === '' ? folder : ''
        return (
                <>
                        {treeOf(files, parent).map((f) => {
                                const id = `tree:${f.id}`
                                if (!isFolder(f))
                                        return (
                                                <Row key={f.id} depth={depth} icon={iconOf(spec.kinds, f)} label={f.name} drop={f.parent} click={ui.pickFile(f)} dclick={ui.openFile(f)} rclick={ui.context(id)} dragRef={ui.grab(f.id, 'tree')}>
                                                        <More id={id} items={treeMenuOf(f)} pick={ui.pickRow(f)} />
                                                </Row>
                                        )
                                return (
                                        <div key={f.id}>
                                                <Row depth={depth} on={active === f.id} open={expand.includes(f.id)} turn={ui.foldTree(f.id)} icon={iconOf(spec.kinds, f, 'folder')} label={f.name} drop={f.id} mark={f.id} click={ui.treeClick(f.id)} rclick={ui.context(id)} dragRef={ui.grab(f.id, 'tree')}>
                                                        <More id={id} items={treeMenuOf(f)} pick={ui.pickRow(f)} />
                                                </Row>
                                                {expand.includes(f.id) && <Branch files={files} parent={f.id} depth={depth + 1} />}
                                        </div>
                                )
                        })}
                </>
        )
}
export const DriveTree = () => {
        const { ui } = useShell()
        return <Branch files={ui.ai.scan('files/')} parent="" depth={1} />
}
