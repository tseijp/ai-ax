import { Drop } from '../../../atoms'
import { useClient } from '../../../react'
import { upgradeUrl } from '../const'
import { homeMenu, storageMenu, treeMenuOf } from '../menus'
import { useDrawer } from '../atoms'
import { useShell } from '../context'
import { dropOf, linkOf, treeOf } from '../utils/nav'
import { iconOf } from '../utils/rows'
import { More } from './leaf'
import { Popup } from './crumbs'
import { CaretBtn, Row } from './row'
import { Side } from './side'
import { DriveTree } from './tree'
import { useFile } from '../boot'
import * as drive from '../../model'
import { kindRows } from '../utils/entries'
import type { Entry } from '../../types'
import type { NavLink } from '../types'
const upgrade = () => window.open(upgradeUrl, '_blank')
const NavCaret = ({ id, home }: { id: string; home: boolean }) => {
        const { ui } = useShell()
        const { shellMenu } = useClient(ui.ai)
        return <CaretBtn click={ui.flip(id)}>{shellMenu === id && (home ? <Drop items={homeMenu} pick={ui.pickHome} /> : <Popup />)}</CaretBtn>
}
const FileRows = () => {
        const { ui, spec } = useShell()
        const { expand } = useClient(ui.ai)
        const file = useFile(ui.ai)
        const rows = kindRows(ui.ai.scan('files/'), [ui.ai.config.name])
        const opened = expand.includes(drive.tree.open)
        return (
                <>
                        {rows.map((f) => {
                                const isOpen = f.id === file
                                return (
                                        <div key={f.id}>
                                                <Row depth={1} on={isOpen} open={isOpen && opened} turn={isOpen ? ui.foldTree(drive.tree.open) : undefined} icon={iconOf(spec.kinds, f, 'folder')} label={f.name} click={isOpen ? undefined : ui.pickFile(f)} dclick={ui.openFile(f)} rclick={ui.context(`files:${f.id}`)} dragRef={ui.grab(f.id, 'tree')}>
                                                        <More id={`files:${f.id}`} items={treeMenuOf(f)} pick={ui.pickRow(f)} />
                                                </Row>
                                                {isOpen && opened && spec.leaf()}
                                        </div>
                                )
                        })}
                </>
        )
}
const KidRows = ({ kids }: { kids: NavLink[] }) => {
        const { ui } = useShell()
        const { mode } = useClient(ui.ai)
        return (
                <>
                        {kids.map((k) => (
                                <Row key={k.id} depth={1} on={mode === k.id} icon={k.icon ?? ''} label={k.label} click={ui.goMode(k.id)} />
                        ))}
                </>
        )
}
const Links = () => {
        const { ui, spec } = useShell()
        const { mode, folder, expand } = useClient(ui.ai)
        const isHome = useFile(ui.ai) === ''
        const self = ui.ai.config.name as string
        return (
                <>
                        {spec.links.map(linkOf).map((link) => {
                                const tree = treeOf(link, self)
                                const open = tree !== '' && expand.includes(tree)
                                return (
                                        <div key={link.id}>
                                                <Row on={isHome && (link.id === '' ? mode === '' && folder === '' : mode === link.id)} open={open} turn={tree ? ui.foldTree(tree) : undefined} icon={link.icon ?? ''} label={link.label} {...dropOf(link)} mark={dropOf(link).drop} click={link.id === '' ? ui.treeClick('') : ui.goMode(link.id)}>
                                                        {tree && <NavCaret id={`nav:${link.id}`} home={link.id === ''} />}
                                                </Row>
                                                {open && tree === drive.tree.home && <DriveTree />}
                                                {open && tree !== drive.tree.home && (link.kids ? <KidRows kids={link.kids} /> : <FileRows />)}
                                        </div>
                                )
                        })}
                </>
        )
}
export const SideBar = () => {
        const { ui, spec } = useShell()
        const { bar, storage, shellMenu } = useClient(ui.ai)
        const drawer = useDrawer()
        return (
                <Side brand={{ ...spec.brand, click: ui.treeClick('') }} bar={bar} drawer={drawer} fold={() => void ui.ai.toggle_bar()} close={ui.closeShell} press={ui.press} storage={storage} upgrade={upgrade} more={ui.flip('storage')} menu={shellMenu === 'storage' ? <Drop items={storageMenu} pick={ui.pickStorage} /> : null}>
                        <Links />
                </Side>
        )
}
