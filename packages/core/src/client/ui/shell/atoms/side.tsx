import { Icon } from '../../share/icon'
import { side } from '../../share/const'
import { icons } from '../icons'
import { storageName, upgradeLabel } from '../const'
import type { ReactNode } from 'react'
import type { Storage } from '../../share/types'
export interface BrandProps {
        icon: string
        color: string
        label: string
        click: () => void
}
export interface SideProps {
        brand: BrandProps
        bar: boolean
        drawer: boolean
        fold: () => void
        close: () => void
        press: (e: any) => void
        storage: Storage
        upgrade: () => void
        menu?: ReactNode
        more: (e: any) => void
        children: ReactNode
}
const iconBtn = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-mute hover:bg-band hover:text-ink'
export const Brand = ({ icon, color, label, click }: BrandProps) => (
        <button onClick={click} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                <Icon name={icon} size={24} color={color} />
                <span className="truncate text-sm font-bold">{label}</span>
        </button>
)
export const Storage_ = ({ storage, upgrade, menu, more }: Pick<SideProps, 'storage' | 'upgrade' | 'menu' | 'more'>) => (
        <div className="relative shrink-0 border-t border-line px-4 pb-4 pt-3">
                <div className="flex h-6 items-center gap-2 text-mute">
                        <Icon name={icons.cloud} size={18} />
                        <span className="tracking-wider">{storageName}</span>
                        <span className="relative ml-auto flex">
                                <button onClick={more} className="flex h-6 w-6 items-center justify-center rounded-full text-mute hover:bg-band">
                                        <Icon name={icons.moreVert} size={16} />
                                </button>
                                {menu}
                        </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line">
                        <div className="h-full rounded-full bg-fill" style={{ width: `${Math.min(100, (storage.used / storage.total) * 100)}%` }} />
                </div>
                <p className="mt-1.5">{storage.text}</p>
                <button onClick={upgrade} className="mt-2.5 h-9 w-full cursor-pointer rounded-full border border-ink font-bold hover:bg-band">
                        {upgradeLabel}
                </button>
        </div>
)
export const Side = ({ brand, bar, drawer, fold, close, press, storage, upgrade, menu, more, children }: SideProps) => (
        <nav data-drop-scope="" onClick={press} className={`fixed inset-y-0 left-0 z-40 flex shrink-0 flex-col border-r border-line bg-pale transition-transform md:static md:translate-x-0 ${drawer ? 'translate-x-0' : '-translate-x-full'} ${bar ? '' : 'md:hidden'}`} style={{ width: side.width }}>
                <div className="flex h-15 shrink-0 items-center gap-1 pr-2 text-[14px]" style={{ paddingLeft: side.brand }}>
                        <Brand {...brand} />
                        <button onClick={fold} className={`${iconBtn} hidden md:flex`}>
                                <Icon name={icons.leftPanelClose} size={20} />
                        </button>
                        <button onClick={close} className={`${iconBtn} md:hidden`}>
                                <Icon name={icons.leftPanelClose} size={20} />
                        </button>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">{children}</div>
                <Storage_ storage={storage} upgrade={upgrade} menu={menu} more={more} />
        </nav>
)
