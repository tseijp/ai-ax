import { Drop } from '../../../atoms'
import * as drive from '../../model'
import { crumbSegs } from '../utils/entries'
import { useClient } from '../../../react'
import { icons } from '../icons'
import { bandLabel, rootCrumb, trashCrumb } from '../const'
import { moreItems } from '../menus'
import { useShell } from '../context'
import { titleOf } from '../utils/nav'
import { Back, Crumbs } from './crumbs'
import { HeadBtn, MainHead, SpBtn, SpHead } from './head'
import { useBoot, useFile } from '../boot'
import { isDrive } from '../utils/url'
const Title = () => {
        const { ui, spec } = useShell()
        const { mode, folder, picked } = useClient(ui.ai)
        const file = useFile(ui.ai)
        const booted = useBoot()
        const expand = spec.expand?.()
        if (expand?.on && expand.gallery) return <Back label={expand.label} click={expand.click} />
        if (file !== '' && spec.head) return <Crumbs tail={booted ? spec.head() : null} caret />
        if (file !== '') return <Crumbs segs={booted ? [{ name: drive.path.basename(file), path: '' }] : []} tail={booted ? spec.title?.() : null} caret />
        if (!isDrive(mode)) return <Back label={titleOf(spec.links, mode)} click={ui.goBack} />
        const segs = crumbSegs(mode === '' ? folder : picked, trashCrumb)
        const last = segs.pop()
        if (mode === '') return <Crumbs segs={segs} click={(path) => ui.treeClick(path)()} drop tail={last?.name ?? rootCrumb} tailDrop={last?.path ?? ''} caret />
        return <Crumbs segs={segs} click={(path) => ui.treeClick(path)()} tail={last?.name ?? titleOf(spec.links, mode)} caret />
}
const Actions = () => {
        const { ui, spec } = useShell()
        const { shellMenu, band } = useClient(ui.ai)
        return (
                <>
                        {spec.extra?.()}
                        <HeadBtn icon={icons.moreVert} click={ui.flip('more')}>
                                {shellMenu === 'more' && <Drop cls="w-80" items={moreItems(band, bandLabel)} pick={ui.pickPage} />}
                        </HeadBtn>
                        <span className="hidden md:flex">{spec.agent}</span>
                        <span className="hidden md:flex">{spec.user}</span>
                </>
        )
}
export const Head = () => {
        const { ui, spec } = useShell()
        const { bar } = useClient(ui.ai)
        return <MainHead bar={bar} open={() => void ui.ai.toggle_bar()} lead={<Title />} undo={() => void ui.ai.undo({})} redo={() => void ui.ai.redo({})} expand={spec.expand?.()} actions={<Actions />} />
}
export const SpTop = () => {
        const { ui, spec } = useShell()
        const { shellMenu, band } = useClient(ui.ai)
        return (
                <SpHead
                        {...spec.brand}
                        home={ui.treeClick('')}
                        drawer={ui.openDrawer}
                        actions={
                                <>
                                        {spec.agent}
                                        <SpBtn icon={icons.moreVert} click={ui.flip('sp-more')}>
                                                {shellMenu === 'sp-more' && <Drop items={moreItems(band, bandLabel)} pick={ui.pickPage} />}
                                        </SpBtn>
                                        {spec.user}
                                </>
                        }
                />
        )
}
