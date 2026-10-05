import { useClient } from '../../../react'
import { Drop } from '../../share/client'
import { AiChat, AiChatButton } from '../../chat/client'
import { Band } from './band'
import { HeadBtn, MainHead, MoreIcon, SpBtn, SpHead } from './head'
import { FileList } from './list'
import { Frame, Main } from './main'
import { Pages } from './page'
import { SideBar } from './links'
import { icons } from '../icons'
import { moreItems, pageMenu, pageModes, pageTitles, spMenu, titleOf, upgradeUrl } from '../const'
import { useDrawer, usePoint } from '../atoms'
import { useBoot, useFile } from '../../drive/boot'
import { modeRows } from '../../drive/tree'
import { Fragment } from 'react'
import type { ReactNode } from 'react'
import type { ShellSpec } from '../types'
const upgrade = () => window.open(upgradeUrl, '_blank')
const Actions = ({ spec }: { spec: ShellSpec }) => {
        const { shellMenu, band } = useClient(spec.ai)
        return (
                <>
                        {spec.extra?.()}
                        <HeadBtn icon={MoreIcon} click={spec.shell.flip('more')}>{shellMenu === 'more' && <Drop cls="w-80" items={moreItems(band, spec.bandLabel, pageMenu)} pick={spec.shell.pickPage} check={icons.check} />}</HeadBtn>
                        <span className="hidden md:flex">
                                <AiChatButton />
                        </span>
                        <span className="hidden md:flex">{spec.user}</span>
                </>
        )
}
const Title = ({ spec }: { spec: ShellSpec }) => {
        const { mode, folder } = useClient(spec.ai)
        const file = useFile(spec.ai)
        const booted = useBoot()
        if (file !== '') return <>{booted && spec.title()}</>
        if (mode === '') return <>{titleOf(folder)}</>
        return <>{spec.titles[mode] ?? pageTitles[mode] ?? titleOf('')}</>
}
const Head = ({ spec }: { spec: ShellSpec }) => {
        const { bar } = useClient(spec.ai)
        const history = spec.history ? { undo: () => void spec.ai.undo({}), redo: () => void spec.ai.redo({}) } : {}
        return <MainHead bar={bar} open={() => void spec.ai.toggle_bar()} title={<Title spec={spec} />} {...history} expand={spec.expand?.()} actions={<Actions spec={spec} />} />
}
const SpTop = ({ spec }: { spec: ShellSpec }) => {
        const { shellMenu, band } = useClient(spec.ai)
        return (
                <SpHead
                        {...spec.brand}
                        home={spec.shell.treeClick('')}
                        drawer={spec.shell.openDrawer}
                        actions={
                                <>
                                        <AiChatButton />
                                        <SpBtn icon={MoreIcon} click={spec.shell.flip('sp-more')}>{shellMenu === 'sp-more' && <Drop items={moreItems(band, spec.bandLabel, spMenu)} pick={spec.shell.pickPage} check={icons.check} />}</SpBtn>
                                        {spec.user}
                                </>
                        }
                />
        )
}
const CreateBand = ({ spec }: { spec: ShellSpec }) => {
        const { band, mode, shellMenu } = useClient(spec.ai)
        const isShown = useFile(spec.ai) !== '' || (spec.bandModes ?? ['', spec.service]).includes(mode)
        if (!band || !isShown) return null
        return <Band cards={spec.bandCards} click={spec.shell.pickCard} popup={(c) => (c.id === 'new' && shellMenu === 'create' ? spec.popup() : null)} />
}
const Explore = ({ spec }: { spec: ShellSpec }) => {
        const { mode, folder, shellMenu } = useClient(spec.ai)
        const point = usePoint()
        const s = spec.shell
        return <FileList rows={modeRows(spec.ai.scan('files/'), mode, folder, spec.service)} kinds={spec.kinds} menu={shellMenu} point={point} flip={s.flip} context={s.context} open={s.openFile} pick={s.pickRow} drag={s.grab} />
}
const Body = ({ spec }: { spec: ShellSpec }) => {
        const { mode, folder, band, bar } = useClient(spec.ai)
        const file = useFile(spec.ai)
        const booted = useBoot()
        const cover = spec.cover?.()
        if (cover) return <Main>{cover}</Main>
        const isEdit = file !== ''
        const isPage = !isEdit && pageModes.includes(mode)
        return (
                <Main drop={!isEdit && mode === '' ? folder : undefined} from="tree os">
                        <Head spec={spec} />
                        {isPage && <Pages mode={mode} lines={spec.helpLines} value={{ band, bar }} flip={spec.shell.flipSetting} />}
                        {!isPage && <CreateBand spec={spec} />}
                        {isEdit && booted && <Fragment key={file}>{spec.editor()}</Fragment>}
                        {!isPage && !isEdit && <Explore spec={spec} />}
                </Main>
        )
}
export const Layout = ({ spec, close, children }: { spec: ShellSpec; close?: () => void; children?: ReactNode }) => {
        const drawer = useDrawer()
        return (
                <Frame drawer={drawer} close={close ?? spec.shell.closeShell} dropRef={spec.shell.drop}>
                        <SpTop spec={spec} />
                        <SideBar spec={spec} drawer={drawer} upgrade={upgrade} />
                        <Body spec={spec} />
                        <AiChat />
                        {children}
                </Frame>
        )
}
export const ItemsPopup = ({ items, pick }: { items: any[]; pick: (m: any) => void }) => <Drop align="left" items={items} pick={pick} check={icons.check} />
