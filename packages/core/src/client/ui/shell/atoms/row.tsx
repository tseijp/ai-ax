import { Icon } from '../../share/icon'
import { side } from '../../share/const'
import { icons } from '../icons'
import type { ReactNode } from 'react'
export interface RowProps {
        depth?: number
        on?: boolean
        open?: boolean
        turn?: (e: any) => void
        icon: string
        color?: string
        label: ReactNode
        drop?: string
        mark?: string
        from?: string
        click?: (e: any) => void
        dclick?: (e: any) => void
        rclick?: (e: any) => void
        dragRef?: any
        children?: ReactNode
}
export interface RowBtnProps {
        icon: string
        size?: number
        cls?: string
        click: (e: any) => void
        children?: ReactNode
}
export const rowCls = (on: boolean) => `flex w-full cursor-pointer items-center rounded-lg text-left text-[14px] text-mute ${on ? 'bg-band' : 'hover:bg-band'}`
export const Fold = ({ open, turn }: { open?: boolean; turn?: (e: any) => void }) => {
        if (!turn) return <span className="shrink-0" style={{ width: side.slot }} />
        return (
                <button onClick={turn} className="flex shrink-0 items-center justify-center" style={{ width: side.slot, height: side.slot }}>
                        <Icon name={icons.chevronRight} size={side.slot} className={open ? 'rotate-90' : ''} />
                </button>
        )
}
export const Row = ({ depth = 0, on = false, open, turn, icon, color, label, drop, mark, from, click, dclick, rclick, dragRef, children }: RowProps) => (
        <div ref={dragRef} data-drop={drop} data-drop-mark={mark} data-drop-from={from} onClick={(e) => (click?.(e), turn?.(e))} onDoubleClick={dclick} onContextMenu={rclick} className={rowCls(on)} style={{ height: side.row, paddingLeft: depth * side.indent }}>
                <Fold open={open} turn={turn} />
                <Icon name={icon} size={side.icon} color={color} />
                <span className={`min-w-0 flex-1 truncate ${on ? 'text-ink' : ''}`} style={{ marginLeft: side.gap }}>
                        {label}
                </span>
                {children}
        </div>
)
export const RowBtn = ({ icon, size = 16, cls = 'hidden md:flex', click, children }: RowBtnProps) => (
        <span data-ghost-hide="" className={`relative shrink-0 ${cls}`}>
                <button onClick={click} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full hover:bg-line">
                        <Icon name={icon} size={size} />
                </button>
                {children}
        </span>
)
export const Caret = (props: Omit<RowBtnProps, 'icon'>) => <RowBtn icon={icons.arrowDropDown} size={18} {...props} />
export const More = (props: Omit<RowBtnProps, 'icon'>) => <RowBtn icon={icons.moreVert} size={16} {...props} />
