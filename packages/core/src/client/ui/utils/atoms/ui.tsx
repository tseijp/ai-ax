import { useLayoutEffect, useRef } from 'react'
import { clampRight } from './fit'
import { Icon, prev, stop } from './icon'
import { arrowDropDown, check, keyboardArrowUp } from './utils/icons'
export const Divider = ({ className = '' }: any) => <div className={'border-t border-[#dbdce0] ' + className} />
export const Popup = ({ className = '', children }: any) => (
        <div className={'absolute z-30 rounded-[4px] bg-white py-2 shadow-[0_2px_10px_rgba(0,0,0,0.25)] ' + className} onClick={stop}>
                {children}
        </div>
)
export const FitPopup = ({ className = '', children }: any) => {
        const ref = useRef<HTMLDivElement>(null)
        useLayoutEffect(() => clampRight(ref.current), [])
        return (
                <div ref={ref} className={'absolute z-30 rounded-[4px] bg-white py-2 shadow-[0_2px_10px_rgba(0,0,0,0.25)] ' + className} onClick={stop}>
                        {children}
                </div>
        )
}
export const MenuRow = ({ label, onClick, checked, hint }: any) => (
        <button className="flex h-11 w-full items-center gap-3 px-4 text-left text-[#3c4043] hover:bg-[#f9f9f9]" onPointerDown={(e) => (prev(e), stop(e), onClick?.(e))} onClick={stop} title={hint}>
                <span className="flex-1">{label}</span>
                {checked && <Icon name={check} size={18} className="text-[#3f51b5]" />}
        </button>
)
export const Head = ({ label, open, onToggle }: any) => (
        <button className="flex h-12 w-full items-center justify-between px-4" onClick={onToggle}>
                <span className="text-[13px] font-medium tracking-[0.8px] text-[#5e5e5e]">{label}</span>
                <Icon name={keyboardArrowUp} size={20} className={'text-[#5e5e5e] transition-transform ' + (open ? '' : 'rotate-180')} />
        </button>
)
export const Toggle = ({ on, onClick }: any) => (
        <button className="flex items-center" onClick={onClick}>
                <span className={'relative h-[14px] w-[34px] rounded-full transition-colors ' + (on ? 'bg-[#9fa8db]' : 'bg-[#dbdce0]')}>
                        <span className={'absolute -top-[3px] size-5 rounded-full transition-all ' + (on ? 'left-[17px] bg-[#3f51b5]' : '-left-[3px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.4)]')} />
                </span>
        </button>
)
export const Modal = ({ onClose, className = '', children }: any) => (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4" onClick={() => onClose()}>
                <div className={'max-h-[85vh] max-w-full overflow-y-auto rounded-[8px] bg-white shadow-[0_4px_20px_rgba(0,0,0,0.3)] ' + className} onClick={stop}>
                        {children}
                </div>
        </div>
)
export const ToolButton = ({ icon, size = 20, on, onClick, title }: any) => (
        <button title={title} className={'flex size-8 flex-none items-center justify-center rounded-full text-[#3c4043] hover:bg-[#f1f3f4] ' + (on ? 'bg-[#e8eaed]' : '')} onPointerDown={(e) => (prev(e), stop(e), onClick?.(e))} onClick={stop}>
                <Icon name={icon} size={size} />
        </button>
)
export const DropButton = ({ label, open, onFlip, width = '' }: any) => (
        <button className={'flex h-8 items-center justify-between gap-1 rounded px-2 text-[#3c4043] hover:bg-[#f1f3f4] ' + width} onPointerDown={(e) => (prev(e), stop(e), onFlip(!open))} onClick={stop}>
                <span className="truncate">{label}</span>
                <Icon name={arrowDropDown} size={18} className="text-[#5e5e5e]" />
        </button>
)
export const BarButton = ({ label, on, onClick, cls = '' }: any) => (
        <button className={`flex h-8 items-center gap-1 rounded px-2 text-[#3c4043] hover:bg-[#f1f3f4] ${on ? 'bg-[#e8eaed]' : ''} ${cls}`} onPointerDown={(e) => (prev(e), stop(e), onClick(e))} onClick={stop}>
                {on && <Icon name={check} size={14} />}
                {label}
        </button>
)
export const VBar = ({ children }: any) => (
        <div className="relative flex items-center gap-1 rounded-[8px] bg-white px-1 py-2 shadow-[0_1px_6px_rgba(0,0,0,0.3)]" onClick={stop}>
                {children}
        </div>
)
export const HBar = ({ children }: any) => (
        <div className="relative flex items-center gap-1 rounded-[8px] bg-white px-2 py-[6px] shadow-[0_1px_6px_rgba(0,0,0,0.3)]" onClick={stop}>
                {children}
        </div>
)
