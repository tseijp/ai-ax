import { Fragment } from 'react'
import { Drop, More as MoreAtom } from '../utils/atoms'
import { useClient } from '../utils/client'
import * as drive from './utils/model'
import { chipRows, crumbSegs, extsOf, kindRows, modeRows, orderRows, suggestRows, treeOf as branchOf } from './entry'
import { isDrive } from './utils/url'
import { dropOf, kindsOf, linkOf, titleOf, treeOf } from './nav'
import { iconOf, kindMenu, kindOf, marks, targetOf } from './utils/row'
import { icons } from './icons'
import { bandLabel, cardCount, chips, fileDefault, homeMenu, moreItems, pageTitles, rootCrumb, rowMenuOf, storageMenu, trashCrumb, treeMenuOf, updatedMenu, userMenu, views } from './const'
import { createBoot } from './boot'
import { createAtoms } from './atoms'
import { install } from './clicks'
import { createNav } from './clicks/nav'
import { Band, Gallery } from './atoms/band'
import { ItemCard, btnOf } from './atoms/card'
import { Chips as ChipsView } from './atoms/chips'
import { Back, Caret, Crumbs, Popup } from './atoms/crumbs'
import { Explore as ExploreView, Suggest } from './atoms/explore'
import { HeadBtn, MainHead, SpBtn, SpHead } from './atoms/head'
import { Line, ListView } from './atoms/list'
import { Frame, Main } from './atoms/main'
import { Pages } from './atoms/page'
import { CaretBtn, Row } from './atoms/row'
import { Side } from './atoms/side'
import type { ReactNode } from 'react'
import type { Item } from '../utils/atoms'
import type { ChipsProps } from './atoms/chips'
import type { RowProps } from './atoms/row'
import type { Entry, NavLink, ShellInput, ShellSpec } from './types'
export interface MoreProps {
        id: string
        items: Item[]
        pick: (m: Item) => void
        cls?: string
        btn?: string
        size?: number
}
export interface LeafProps extends Omit<RowProps, 'rclick' | 'children'> {
        id: string
        items: Item[]
        pick: (m: Item) => void
}
export const shell = (ai: any, input: ShellInput = {}) => {
        const blank = input.blank ?? fileDefault
        const boot = createBoot(ai)
        const atoms = createAtoms()
        install(ai, { blank, gotoFile: boot.gotoFile })
        const ui = createNav(ai, input, blank, boot, atoms)
        const More = ({ id, items, pick, cls, btn, size }: MoreProps) => {
                const { shellMenu } = useClient(ai)
                return <MoreAtom items={items} pick={pick} open={shellMenu === id} flip={ui.flip(id)} point={atoms.usePoint()} cls={cls} btn={btn} size={size} />
        }
        const Leaf = ({ id, items, pick, ...row }: LeafProps) => (
                <Row {...row} rclick={ui.context(id)}>
                        <More id={id} items={items} pick={pick} />
                </Row>
        )
        const Chips = (props: Omit<ChipsProps, 'open' | 'flip' | 'close'>) => {
                const { shellMenu } = useClient(ai)
                return <ChipsView {...props} open={shellMenu} flip={ui.flip} close={ui.closeShell} />
        }
        const layout = (spec: ShellSpec) => {
                const entry = (e: Entry, zone: string, id: string) => ({ e, k: kindOf(spec.kinds, e), dragRef: e.trashed ? undefined : ui.grab(e.id, zone), marks: marks(targetOf(e)), click: ui.selectRow(e), dclick: ui.openFile(e), rclick: ui.context(id) })
                const menu = (e: Entry, id: string, btn: string, size: number) => <More id={id} items={rowMenuOf(e)} pick={ui.pickRow(e)} cls="flex" btn={btn} size={size} />
                const Insert = () => {
                        const out = typeof spec.popup === 'function' ? spec.popup() : spec.popup
                        return (
                                <Popup items={Array.isArray(out) ? out : null} pick={ui.pickInsert}>
                                        {Array.isArray(out) ? null : out}
                                </Popup>
                        )
                }
                const Card = ({ e, sm, zone }: { e: Entry; sm?: boolean; zone: string }) => {
                        const { picked } = useClient(ai)
                        return (
                                <ItemCard {...entry(e, zone, `${zone}:${e.id}`)} on={picked === e.id} sm={sm} pin={ui.pin(e)}>
                                        {menu(e, `${zone}:${e.id}`, `${btnOf(sm)} hover:bg-band`, sm ? 18 : 24)}
                                </ItemCard>
                        )
                }
                const Lines = ({ rows }: { rows: Entry[] }) => {
                        const { picked } = useClient(ai)
                        const checked: string[] = atoms.useChecked()
                        return (
                                <ListView all={rows.length > 0 && rows.every((r) => checked.includes(r.id))} tickAll={atoms.tickAll(rows.map((r) => r.id))}>
                                        {rows.map((e) => (
                                                <Line key={e.id} {...entry(e, 'list', `row:${e.id}`)} on={picked === e.id} checked={checked.includes(e.id)} tick={atoms.tick(e.id)}>
                                                        {menu(e, `row:${e.id}`, 'h-6 w-6 hover:bg-band', 24)}
                                                </Line>
                                        ))}
                                </ListView>
                        )
                }
                const Explore = () => {
                        const { mode, folder, display, filters, query } = useClient(ai)
                        const files = ai.scan('files/') as Entry[]
                        const base = modeRows(files, mode, folder, kindsOf(spec.links, mode))
                        const rows = orderRows(chipRows(base, filters, query), mode)
                        const picks = mode === '' ? suggestRows(files, folder) : []
                        const shown = (list: Item[]) => (base.length ? list : [])
                        const menus = { kind: kindMenu(spec.kinds).filter((m) => base.some((e) => e.kind === m.id)), user: shown(userMenu), updated: shown(updatedMenu), ext: extsOf(base).map((x) => ({ id: x, label: `.${x}` })) }
                        const suggest = (
                                <Suggest count={picks.length}>
                                        {picks.map((e) => (
                                                <Card key={e.id} e={e} sm zone="suggest" />
                                        ))}
                                </Suggest>
                        )
                        const filter = <Chips chips={chips} values={filters} menus={menus} set={ui.filter} view={{ items: views, value: display, pick: ui.display }} search={{ value: query, set: ui.search }} />
                        return (
                                <ExploreView suggest={suggest} filter={filter} tiled={display === 'item'} empty={rows.length === 0}>
                                        {display === 'list' ? <Lines rows={rows} /> : rows.map((e) => <Card key={e.id} e={e} zone="item" />)}
                                </ExploreView>
                        )
                }
                const Branch = ({ files, parent, depth }: { files: Entry[]; parent: string; depth: number }): any => {
                        const { mode, folder, expand } = useClient(ai)
                        const active = mode === '' ? folder : ''
                        return (
                                <>
                                        {branchOf(files, parent).map((f) => {
                                                const id = `tree:${f.id}`
                                                const more = <More id={id} items={treeMenuOf(f)} pick={ui.pickRow(f)} />
                                                if (!drive.path.isFolder(f))
                                                        return (
                                                                <Row key={f.id} depth={depth} icon={iconOf(spec.kinds, f)} label={f.name} drop={f.parent} click={ui.pickFile(f)} dclick={ui.openFile(f)} rclick={ui.context(id)} dragRef={ui.grab(f.id, 'tree')}>
                                                                        {more}
                                                                </Row>
                                                        )
                                                return (
                                                        <div key={f.id}>
                                                                <Row depth={depth} on={active === f.id} open={expand.includes(f.id)} turn={ui.foldTree(f.id)} icon={iconOf(spec.kinds, f, 'folder')} label={f.name} drop={f.id} mark={f.id} click={ui.treeClick(f.id)} rclick={ui.context(id)} dragRef={ui.grab(f.id, 'tree')}>
                                                                        {more}
                                                                </Row>
                                                                {expand.includes(f.id) && <Branch files={files} parent={f.id} depth={depth + 1} />}
                                                        </div>
                                                )
                                        })}
                                </>
                        )
                }
                const FileRows = () => {
                        const { expand } = useClient(ai)
                        const file = boot.useFile()
                        const rows = kindRows(ai.scan('files/'), [ai.config.name])
                        const opened = expand.includes(drive.tree.open)
                        return (
                                <>
                                        {rows.map((f) => {
                                                const isOpen = f.id === file
                                                return (
                                                        <div key={f.id}>
                                                                <Row depth={1} on={isOpen} open={isOpen && opened} turn={isOpen ? ui.foldTree(drive.tree.open) : undefined} icon={iconOf(spec.kinds, f)} label={f.name} click={isOpen ? undefined : ui.pickFile(f)} dclick={ui.openFile(f)} rclick={ui.context(`files:${f.id}`)} dragRef={ui.grab(f.id, 'tree')}>
                                                                        <More id={`files:${f.id}`} items={treeMenuOf(f)} pick={ui.pickRow(f)} />
                                                                </Row>
                                                                {isOpen && opened && spec.leaf()}
                                                        </div>
                                                )
                                        })}
                                </>
                        )
                }
                const Links = () => {
                        const { mode, folder, expand, shellMenu } = useClient(ai)
                        const isHome = boot.useFile() === ''
                        const self = ai.config.name as string
                        const kids = (list: NavLink[]) => list.map((k) => <Row key={k.id} depth={1} on={mode === k.id} icon={k.icon ?? ''} label={k.label} click={ui.goMode(k.id)} />)
                        return (
                                <>
                                        {spec.links.map(linkOf).map((link) => {
                                                const tree = treeOf(link, self)
                                                const open = tree !== '' && expand.includes(tree)
                                                const id = `nav:${link.id}`
                                                return (
                                                        <div key={link.id}>
                                                                <Row on={isHome && (link.id === '' ? mode === '' && folder === '' : mode === link.id)} open={open} turn={tree ? ui.foldTree(tree) : undefined} icon={link.icon ?? ''} label={link.label} {...dropOf(link)} mark={dropOf(link).drop} click={link.id === '' ? ui.treeClick('') : ui.goMode(link.id)}>
                                                                        {tree && <CaretBtn click={ui.flip(id)}>{shellMenu === id && (link.id === '' ? <Drop items={homeMenu} pick={ui.pickHome} /> : <Insert />)}</CaretBtn>}
                                                                </Row>
                                                                {open && tree === drive.tree.home && <Branch files={ai.scan('files/')} parent="" depth={1} />}
                                                                {open && tree !== drive.tree.home && (link.kids ? kids(link.kids) : <FileRows />)}
                                                        </div>
                                                )
                                        })}
                                </>
                        )
                }
                const SideBar = () => {
                        const { bar, storage, shellMenu } = useClient(ai)
                        return (
                                <Side brand={{ ...spec.brand, click: ui.treeClick('') }} bar={bar} drawer={atoms.useDrawer()} fold={() => void ai.toggle_bar()} close={ui.closeShell} press={ui.press} storage={storage} foot={spec.foot} more={ui.flip('storage')} menu={shellMenu === 'storage' ? <Drop items={storageMenu} pick={ui.pickStorage} /> : null}>
                                        <Links />
                                </Side>
                        )
                }
                const Title = () => {
                        const { mode, folder, picked, shellMenu } = useClient(ai)
                        const file = boot.useFile()
                        const booted = boot.useBoot()
                        const expand = spec.expand?.()
                        const caret = (
                                <Caret open={shellMenu === 'crumb'} flip={ui.flip('crumb')}>
                                        <Insert />
                                </Caret>
                        )
                        if (expand?.on && expand.gallery) return <Back label={expand.label} click={expand.click} />
                        if (file !== '' && spec.head) return <Crumbs tail={booted ? spec.head() : null} caret={caret} />
                        if (file !== '') return <Crumbs segs={booted ? [{ name: drive.path.basename(file), path: '' }] : []} tail={booted ? spec.title?.() : null} caret={caret} />
                        if (!isDrive(mode)) return <Back label={titleOf(spec.links, mode)} click={ui.goBack} />
                        const segs = crumbSegs(mode === '' ? folder : picked, trashCrumb)
                        const last = segs.pop()
                        if (mode === '') return <Crumbs segs={segs} click={(path) => ui.treeClick(path)()} drop tail={last?.name ?? rootCrumb} tailDrop={last?.path ?? ''} caret={caret} />
                        return <Crumbs segs={segs} click={(path) => ui.treeClick(path)()} tail={last?.name ?? titleOf(spec.links, mode)} caret={caret} />
                }
                const Head = () => {
                        const { bar, shellMenu, band } = useClient(ai)
                        const actions = (
                                <>
                                        <HeadBtn icon={icons.moreVert} click={ui.flip('more')}>
                                                {shellMenu === 'more' && <Drop cls="w-80" items={moreItems(band, bandLabel)} pick={ui.pickPage} />}
                                        </HeadBtn>
                                        <span className="hidden md:flex">{spec.agent}</span>
                                        <span className="hidden md:flex">{spec.user}</span>
                                </>
                        )
                        return <MainHead bar={bar} open={() => void ai.toggle_bar()} lead={<Title />} undo={() => void ai.undo({})} redo={() => void ai.redo({})} expand={spec.expand?.()} extra={spec.extra?.()} actions={actions} />
                }
                const SpTop = () => {
                        const { shellMenu, band } = useClient(ai)
                        const actions = (
                                <>
                                        {spec.agent}
                                        <SpBtn icon={icons.moreVert} click={ui.flip('sp-more')}>
                                                {shellMenu === 'sp-more' && <Drop items={moreItems(band, bandLabel)} pick={ui.pickPage} />}
                                        </SpBtn>
                                        {spec.user}
                                </>
                        )
                        return <SpHead {...spec.brand} home={ui.treeClick('')} drawer={ui.openDrawer} actions={actions} />
                }
                const Body = () => {
                        const { mode, band, bar, folder, shellMenu } = useClient(ai)
                        const file = boot.useFile()
                        const booted = boot.useBoot()
                        const expand = spec.expand?.()
                        const isEdit = file !== ''
                        const isPage = !isEdit && mode in pageTitles
                        const gallery = !isEdit && expand?.on ? expand.gallery?.() : undefined
                        const listed = kindsOf(spec.links, mode).length > 0
                        const cards = typeof spec.cards === 'function' ? spec.cards() : spec.cards
                        const drop = isEdit || !isDrive(mode) ? undefined : listed ? '' : folder
                        const popup = (c: Item) => ((c.id === 'new' && shellMenu === 'create') || (c.menu && shellMenu === c.id) ? <Insert /> : null)
                        return (
                                <Main drop={drop} from={mode === '' ? 'tree os' : 'os'}>
                                        <Head />
                                        {isPage && <Pages mode={mode} lines={spec.help} value={{ band, bar }} flip={ui.flipSetting} />}
                                        {band && !isPage && !gallery && (isEdit || isDrive(mode)) && <Band cards={cards} click={ui.pickCard} popup={popup} count={cardCount} />}
                                        {gallery && <Gallery cards={gallery} click={ui.pickCard} popup={popup} count={cardCount} />}
                                        {isEdit && booted && <Fragment key={file}>{spec.editor()}</Fragment>}
                                        {!isPage && !isEdit && !gallery && <Explore />}
                                </Main>
                        )
                }
                const Layout = ({ children }: { children?: ReactNode }) => {
                        const drawer = atoms.useDrawer()
                        const cover = (useClient(ai), spec.cover?.())
                        return (
                                <Frame drawer={!cover && drawer} close={ui.closeShell} dropRef={ui.drop}>
                                        {cover}
                                        {!cover && <SpTop />}
                                        {!cover && <SideBar />}
                                        {!cover && <Body />}
                                        {!cover && children}
                                </Frame>
                        )
                }
                return Layout
        }
        return { ...ui, boot: boot.bootShell, More, Leaf, Chips, layout }
}
export type Shell = ReturnType<typeof shell>
