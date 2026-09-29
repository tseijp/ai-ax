import { Drop } from '../../share/client'
import { Icon } from '../../share/icon'
import { More } from './row'
import { icons } from '../icons'
import { treeMenuOf } from '../const'
import type { Entry } from '../../drive/types'
import type { Item, Point } from '../../share/types'
export interface ListProps {
        rows: Entry[]
        kinds: Record<string, { icon: string; color: string }>
        menu: string
        point: Point | null
        flip: (id: string) => (e: any) => void
        context: (id: string) => (e: any) => void
        open: (e: Entry) => (ev: any) => void
        pick: (e: Entry) => (m: Item) => void
        drag: (id: string, zone?: string) => any
}
export const emptyLabel = 'ファイルがありません'
const dropOf = (e: Entry) => (e.kind.startsWith('folder') && !e.trashed ? e.id : undefined)
export const Tile = ({ e, kinds }: { e: Entry; kinds: ListProps['kinds'] }) => {
        const k = kinds[e.kind] ?? kinds.file
        return (
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-band">
                        <Icon name={k.icon} size={20} color={k.color} />
                </span>
        )
}
export const FileList = ({ rows, kinds, menu, point, flip, context, open, pick, drag }: ListProps) => {
        if (rows.length === 0) return <p className="px-4 pt-8 text-mute md:px-7">{emptyLabel}</p>
        return (
                <div className="flex flex-1 flex-col px-4 pb-10 md:pl-7 md:pr-9">
                        <div className="mt-3">
                                {rows.map((e) => (
                                        <div key={e.id} ref={e.trashed ? undefined : drag(e.id, 'list')} data-drop={dropOf(e)} data-drop-mark={dropOf(e)} onDoubleClick={open(e)} onContextMenu={context(`row:${e.id}`)} className="flex cursor-pointer items-center gap-3 border-b border-line py-3 pl-2.5 pr-1 hover:bg-pale">
                                                <Tile e={e} kinds={kinds} />
                                                <span className="flex min-w-0 flex-1 items-center gap-1 truncate text-[14px]">
                                                        {e.name}
                                                        {e.pinned && <Icon name={icons.keepFill} size={14} className="shrink-0 text-mute" />}
                                                </span>
                                                <span className="hidden shrink-0 text-mute md:inline">{e.size}</span>
                                                <span className="hidden shrink-0 text-mute md:inline">{e.date}</span>
                                                <More cls="flex" click={flip(`row:${e.id}`)}>
                                                        {menu === `row:${e.id}` && <Drop point={point} items={treeMenuOf(e)} pick={pick(e)} check={icons.check} />}
                                                </More>
                                        </div>
                                ))}
                        </div>
                </div>
        )
}
