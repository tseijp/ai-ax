import { Drop, Icon } from '../../utils/atoms'
import { useClient } from '../../utils/react'
import { icons } from '../icons'
import { useShell } from '../context'
import { marks } from '../utils/row'
import type { ReactNode } from 'react'
import type { Seg } from '../utils/entry'
export interface CrumbsProps {
        segs?: Seg[]
        click?: (path: string) => void
        drop?: boolean
        tail?: ReactNode
        tailDrop?: string
        caret?: boolean
}
export const Popup = () => {
        const { ui, spec } = useShell()
        const out = typeof spec.popup === 'function' ? spec.popup() : spec.popup
        if (Array.isArray(out)) return <Drop align="left" cls="w-[300px]" items={out} pick={ui.pickInsert} />
        return <>{out}</>
}
export const Caret = () => {
        const { ui } = useShell()
        const { shellMenu } = useClient(ui.ai)
        return (
                <span className="relative flex shrink-0">
                        <button onClick={ui.flip('crumb')} className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-mute hover:bg-band">
                                <Icon name={icons.arrowDropDown} size={20} />
                        </button>
                        {shellMenu === 'crumb' && <Popup />}
                </span>
        )
}
const Seg_ = ({ s, click, drop }: { s: Seg; click?: (path: string) => void; drop: boolean }) => {
        if (!click) return <span className="truncate text-mute">{s.name}</span>
        return (
                <button {...(drop ? marks(s.path) : {})} onClick={() => click(s.path)} className="-m-1 cursor-pointer truncate rounded-lg px-2 py-1 text-mute hover:bg-band">
                        {s.name}
                </button>
        )
}
export const Crumbs = ({ segs = [], click, drop = false, tail, tailDrop, caret = false }: CrumbsProps) => (
        <div className="flex min-w-0 flex-1 items-center gap-3 self-stretch">
                <div className="flex min-w-0 items-center gap-1">
                        {segs.map((s, i) => (
                                <span key={`${s.path}:${i}`} className="flex min-w-0 items-center gap-1">
                                        {i > 0 && <span className="text-mute">/</span>}
                                        <Seg_ s={s} click={click} drop={drop} />
                                </span>
                        ))}
                        {tail && segs.length > 0 && <span className="text-mute">/</span>}
                        {tail && (
                                <span {...(tailDrop !== undefined ? marks(tailDrop) : {})} className="-m-1 min-w-0 truncate px-2 py-1 font-bold">
                                        {tail}
                                </span>
                        )}
                </div>
                {caret && <Caret />}
        </div>
)
export const Back = ({ label, click }: { label: string; click: () => void }) => (
        <button onClick={click} className="flex min-w-0 cursor-pointer items-center gap-2 font-bold">
                <Icon name={icons.arrowBack} size={20} className="text-mute" />
                <span className="truncate">{label}</span>
        </button>
)
