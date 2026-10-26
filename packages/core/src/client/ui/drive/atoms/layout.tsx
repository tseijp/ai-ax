import { Fragment } from 'react'
import { useClient } from '../../utils/client'
import { cardCount, pageTitles } from '../const'
import { ShellContext, useShell } from '../context'
import { useDrawer } from '../atoms'
import { kindsOf } from '../nav'
import { Band, Cards } from './band'
import { Popup } from './crumbs'
import { Explore } from './explore'
import { SideBar } from './links'
import { Frame, Main } from './main'
import { Pages } from './page'
import { Head, SpTop } from './title'
import { useBoot, useFile } from '../context'
import { isDrive } from '../utils/url'
import type { ReactNode } from 'react'
import type { Shell } from '../shell'
import type { ShellSpec } from '../types'
import type { Item } from '../../utils/atoms'
export interface LayoutProps {
        ui: Shell
        spec: ShellSpec
        close?: () => void
        children?: ReactNode
}
const CreateBand = ({ cards, band }: { cards: Item[]; band?: boolean }) => {
        const { ui } = useShell()
        const { shellMenu } = useClient(ui.ai)
        const popup = (c: Item) => ((c.id === 'new' && shellMenu === 'create') || (c.menu && shellMenu === c.id) ? <Popup /> : null)
        if (band) return <Band cards={cards} click={ui.pickCard} popup={popup} count={cardCount} />
        return (
                <section className="flex-1 px-4 pb-10 pt-3 md:pl-7 md:pr-9">
                        <Cards cards={cards} click={ui.pickCard} popup={popup} count={cardCount} />
                </section>
        )
}
const Body = () => {
        const { ui, spec } = useShell()
        const { mode, band, bar, folder } = useClient(ui.ai)
        const file = useFile(ui.ai)
        const booted = useBoot()
        const expand = spec.expand?.()
        const isEdit = file !== ''
        const isPage = !isEdit && mode in pageTitles
        const gallery = !isEdit && expand?.on ? expand.gallery?.() : undefined
        const listed = kindsOf(spec.links, mode).length > 0
        const cards = typeof spec.cards === 'function' ? spec.cards() : spec.cards
        const drop = isEdit || !isDrive(mode) ? undefined : listed ? '' : folder
        return (
                <Main drop={drop} from={mode === '' ? 'tree os' : 'os'}>
                        <Head />
                        {isPage && <Pages mode={mode} lines={spec.help} value={{ band, bar }} flip={ui.flipSetting} />}
                        {band && !isPage && !gallery && (isEdit || isDrive(mode)) && <CreateBand cards={cards} band />}
                        {gallery && <CreateBand cards={gallery} />}
                        {isEdit && booted && <Fragment key={file}>{spec.editor()}</Fragment>}
                        {!isPage && !isEdit && !gallery && <Explore />}
                </Main>
        )
}
export const Layout = ({ ui, spec, close, children }: LayoutProps) => {
        const drawer = useDrawer()
        const cover = (useClient(ui.ai), spec.cover?.())
        return (
                <ShellContext.Provider value={{ ui, spec }}>
                        <Frame drawer={!cover && drawer} close={close ?? ui.closeShell} dropRef={ui.drop}>
                                {cover}
                                {!cover && <SpTop />}
                                {!cover && <SideBar />}
                                {!cover && <Body />}
                                {!cover && children}
                        </Frame>
                </ShellContext.Provider>
        )
}
