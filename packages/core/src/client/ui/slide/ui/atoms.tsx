import { useLayoutEffect, useRef } from 'react'
import { Icon } from '../../atoms'
import { check, imageFill, keyboardArrowUp } from '../icons'
import { clampRight } from '../utils/layout'
import { prev, stop } from './context'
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
const Ph = ({ className = '' }: any) => (
        <span className={'flex items-center justify-center border border-[#dadada] bg-white text-[#5e5e5e] ' + className}>
                <Icon name={imageFill} size={11} />
        </span>
)
const Ln = ({ className = 'w-full' }: any) => <span className={'block h-[3px] rounded bg-[#dadada] ' + className} />
const Lines = ({ n, cls = '' }: { n: number; cls?: string }) => (
        <span className={'flex flex-col gap-[4px] ' + cls}>
                {Array.from({ length: n }, (_, i) => (
                        <Ln key={i} className={i === n - 1 && n > 1 ? 'w-4/5' : 'w-full'} />
                ))}
        </span>
)
export const Shape = ({ variant }: any) => {
        if (variant === 'img-text')
                return (
                        <span className="flex w-full items-center gap-2">
                                <Ph className="h-9 w-12" />
                                <Lines n={3} cls="flex-1" />
                        </span>
                )
        if (variant === 'imgs-text')
                return (
                        <span className="grid w-full grid-cols-2 gap-x-2 gap-y-[5px]">
                                <Ph className="h-7" />
                                <Ph className="h-7" />
                                <Lines n={2} />
                                <Lines n={2} />
                        </span>
                )
        if (variant === 'side-large')
                return (
                        <span className="flex w-full items-center gap-2">
                                <span className="flex w-8 flex-col gap-2">
                                        <Ph className="h-6" />
                                        <Ph className="h-6" />
                                </span>
                                <Ph className="h-[52px] flex-1" />
                        </span>
                )
        if (variant === 'cols3')
                return (
                        <span className="grid w-full grid-cols-3 gap-x-2 gap-y-[5px]">
                                {[0, 1, 2].map((i) => (
                                        <Ph key={i} className="h-6" />
                                ))}
                                {[0, 1, 2].map((i) => (
                                        <Lines key={i} n={2} />
                                ))}
                        </span>
                )
        if (variant === 'pairs')
                return (
                        <span className="grid w-full grid-cols-2 gap-2">
                                {[0, 1].map((i) => (
                                        <span key={i} className="flex items-center gap-1">
                                                <Ph className="h-6 w-7" />
                                                <Lines n={2} cls="flex-1" />
                                        </span>
                                ))}
                        </span>
                )
        return (
                <span className="grid w-full grid-cols-4 gap-x-1 gap-y-[5px]">
                        {[0, 1, 2, 3].map((i) => (
                                <Ph key={i} className="h-6" />
                        ))}
                        {[0, 1, 2, 3].map((i) => (
                                <Ln key={i} />
                        ))}
                </span>
        )
}
export const sectionBg = (s: { bg?: string; style: string }, swatch: string) => {
        if (s.bg) return { backgroundImage: `url(${s.bg})`, backgroundSize: 'cover', backgroundPosition: 'center' }
        if (s.style === 'スタイル 2') return { background: '#f2f2f2' }
        if (s.style === 'スタイル 3') return { background: swatch, color: '#ffffff' }
        return {}
}
