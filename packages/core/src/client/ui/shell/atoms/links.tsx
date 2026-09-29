import { useClient } from '../../../react'
import { Drop } from '../../share/client'
import { Row, More, Caret } from './row'
import { Side } from './side'
import { DriveTree } from './tree'
import { icons } from '../icons'
import { homeMenu, storageMenu, treeMenuOf } from '../const'
import { usePoint } from '../atoms'
import { gotoFile } from '../../drive/intent'
import type { Entry } from '../../drive/types'
import type { ShellSpec } from '../types'
const byName = (a: Entry, b: Entry) => a.name.localeCompare(b.name)
export const TreeMore = ({ spec, e, zone = 'tree' }: { spec: ShellSpec; e: Entry; zone?: string }) => {
        const { shellMenu } = useClient(spec.ai)
        const point = usePoint()
        return <More click={spec.shell.flip(`${zone}:${e.id}`)}>{shellMenu === `${zone}:${e.id}` && <Drop point={point} items={treeMenuOf(e)} pick={spec.shell.pickRow(e)} check={icons.check} />}</More>
}
const NavCaret = ({ spec, id }: { spec: ShellSpec; id: string }) => {
        const { shellMenu } = useClient(spec.ai)
        return (
                <Caret click={spec.shell.flip(id)}>
                        {shellMenu === id && id === 'root' && <Drop items={homeMenu} pick={spec.shell.pickHome} check={icons.check} />}
                        {shellMenu === id && id !== 'root' && spec.popup()}
                </Caret>
        )
}
const FileRows = ({ spec }: { spec: ShellSpec }) => {
        const { mode, expand } = useClient(spec.ai)
        const rows = (spec.ai.scan('files/') as Entry[]).filter((e) => !e.trashed && e.kind === spec.service).sort(byName)
        const opened = expand.includes('.open')
        const isOpen = (f: Entry) => f.id === spec.file
        return (
                <>
                        {spec.file === '' && (
                                <div>
                                        <Row depth={1} on={mode === 'edit'} open={opened} turn={spec.shell.foldTree('.open')} icon={spec.kinds.folder.icon} label={spec.fallback()} click={spec.shell.goMode('edit')} />
                                        {opened && spec.leaf()}
                                </div>
                        )}
                        {rows.map((f) => (
                                <div key={f.id}>
                                        <Row depth={1} on={mode === 'edit' && isOpen(f)} open={isOpen(f) && opened} turn={isOpen(f) ? spec.shell.foldTree('.open') : undefined} icon={spec.kinds.folder.icon} label={f.name} click={isOpen(f) ? spec.shell.goMode('edit') : () => gotoFile(f.id)} dclick={spec.shell.openFile(f)} rclick={spec.shell.context(`${spec.service}:${f.id}`)} dragRef={spec.shell.grab(f.id, 'tree')}>
                                                <TreeMore spec={spec} e={f} zone={spec.service} />
                                        </Row>
                                        {isOpen(f) && opened && spec.leaf()}
                                </div>
                        ))}
                </>
        )
}
const Links = ({ spec }: { spec: ShellSpec }) => {
        const { mode, folder, expand } = useClient(spec.ai)
        const rows = spec.ai.scan('files/') as Entry[]
        const s = spec.shell
        return (
                <>
                        {spec.links.map((link) => (
                                <div key={link.id}>
                                        <Row on={link.id === '' ? mode === '' && folder === '' : mode === link.id} open={!!link.tree && expand.includes(link.tree)} turn={link.tree ? s.foldTree(link.tree) : undefined} icon={link.icon} label={link.label} drop={link.drop} mark={link.drop} from={link.from} click={link.id === '' ? s.treeClick('') : s.goMode(link.id)}>
                                                {link.menu && <NavCaret spec={spec} id={link.menu} />}
                                        </Row>
                                        {link.tree === '.home' && expand.includes(link.tree) && <DriveTree files={rows} parent="" depth={1} expand={expand} active={mode === '' ? folder : ''} kinds={spec.kinds} fold={s.foldTree} enter={s.treeClick} file={s.pickFile} open={s.openFile} rclick={(e: Entry) => s.context(`tree:${e.id}`)} menu={(e: Entry) => <TreeMore spec={spec} e={e} />} drag={s.grab} />}
                                        {link.tree && link.tree !== '.home' && expand.includes(link.tree) && <FileRows spec={spec} />}
                                </div>
                        ))}
                </>
        )
}
export const SideBar = ({ spec, drawer, upgrade }: { spec: ShellSpec; drawer: boolean; upgrade: () => void }) => {
        const { bar, storage, shellMenu } = useClient(spec.ai)
        const s = spec.shell
        return (
                <Side brand={{ ...spec.brand, click: s.treeClick('') }} bar={bar} drawer={drawer} fold={() => void spec.ai.toggle_bar()} close={s.closeShell} press={s.press} storage={storage} upgrade={upgrade} more={s.flip('storage')} menu={shellMenu === 'storage' ? <Drop items={storageMenu} pick={s.pickStorage} check={icons.check} /> : null}>
                        <Links spec={spec} />
                </Side>
        )
}
