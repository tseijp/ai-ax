import { Icon } from '../../share/icon'
import { icons } from '../icons'
import type { ReactNode } from 'react'
export interface SpHeadProps {
        icon: string
        color: string
        label: string
        home: () => void
        actions: ReactNode
        drawer: (e: any) => void
}
export interface MainHeadProps {
        bar: boolean
        open: () => void
        title: ReactNode
        back?: () => void
        undo?: () => void
        redo?: () => void
        expand?: { label: string; icon: string; on: boolean; click: () => void }
        actions: ReactNode
}
const iconBtn = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-mute hover:bg-band hover:text-ink'
const headBtn = 'flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-mute hover:bg-band hover:text-ink'
export const SpHead = ({ icon, color, label, home, actions, drawer }: SpHeadProps) => (
        <header className="fixed inset-x-0 top-0 z-20 flex h-14 items-center gap-1 bg-white pl-4 pr-3 md:hidden">
                <button onClick={home} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                        <Icon name={icon} size={24} color={color} />
                        <span className="truncate text-sm font-bold">{label}</span>
                </button>
                <div className="ml-auto flex shrink-0 items-center gap-1">
                        {actions}
                        <button onClick={drawer} className={iconBtn}>
                                <Icon name={icons.menuIcon} size={22} />
                        </button>
                </div>
        </header>
)
export const HeadBtn = ({ icon, size = 20, click, children }: { icon: string; size?: number; click: (e: any) => void; children?: ReactNode }) => (
        <span className="relative hidden md:flex">
                <button onClick={click} className={headBtn}>
                        <Icon name={icon} size={size} />
                </button>
                {children}
        </span>
)
export const MainHead = ({ bar, open, title, back, undo, redo, expand, actions }: MainHeadProps) => (
        <div className="mt-2.5 flex h-8 shrink-0 items-center gap-2 px-4 md:pl-7 md:pr-9">
                {!bar && (
                        <button onClick={open} className={`${headBtn} hidden md:flex`}>
                                <Icon name={icons.leftPanelOpen} size={20} />
                        </button>
                )}
                {!back && <h1 className="min-w-0 truncate font-bold">{title}</h1>}
                {back && (
                        <button onClick={back} className="flex min-w-0 cursor-pointer items-center gap-2 font-bold">
                                <Icon name={icons.arrowBack} size={20} className="text-mute" />
                                <span className="truncate">{title}</span>
                        </button>
                )}
                <div className="relative ml-auto flex shrink-0 items-center gap-1">
                        {undo && <HeadBtn icon={icons.undoIcon} click={undo} />}
                        {redo && <HeadBtn icon={icons.redoIcon} click={redo} />}
                        {expand && (
                                <button onClick={expand.click} className={`flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2 hover:bg-band ${expand.on ? 'text-ink' : 'text-mute'}`}>
                                        <span className="hidden md:inline">{expand.label}</span>
                                        <Icon name={expand.icon || icons.unfoldMore} size={18} />
                                </button>
                        )}
                        {actions}
                </div>
        </div>
)
export const SpBtn = ({ icon, size = 20, click, children }: { icon: string; size?: number; click: (e: any) => void; children?: ReactNode }) => (
        <span className="relative flex">
                <button onClick={click} className={iconBtn}>
                        <Icon name={icon} size={size} />
                </button>
                {children}
        </span>
)
export const MoreIcon = icons.moreVert
