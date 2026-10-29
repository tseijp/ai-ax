import { useRef } from 'react'
import { useClient } from '../../utils/client'
import { DropButton, HBar, Icon, MenuRow, Popup, ToolButton, VBar } from '../../utils/atoms'
import { aligns, btnStyles, socialScales, socialShapes, socialTones } from '../const'
import { add, arrowDropDown, check, contentCopy, deleteIcon, editIcon, formatAlignLeft, link as linkIcon, moreHoriz, remove } from '../utils/icons'
import { prev, stop } from '../../utils/atoms'
import type { Scope } from './context'
export const createBars = (scope: Scope, parts: any) => {
        const { ai } = scope
        const Drop = ({ id, label, width }: any) => {
                const open = useClient(ai).formatMenu === id
                return <DropButton label={label} width={width} open={open} onFlip={() => void ai.open_format_menu({ id: open ? '' : id })} />
        }
        const LinkRow = ({ v, className = '' }: any) => {
                const input = useRef<HTMLInputElement>(null)
                return (
                        <Popup className={'flex w-[280px] items-center gap-2 px-3 ' + className}>
                                <input ref={input} autoFocus defaultValue={v.href ?? ''} placeholder="リンクを貼り付け" className="h-8 flex-1 border-b border-[#dbdce0] outline-none focus:border-[#3f51b5]" onKeyDown={(e: any) => e.key === 'Enter' && void ai.insert_link({ url: e.target.value })} />
                                <button className="text-[#3f51b5]" onClick={() => void ai.insert_link({ url: input.current?.value ?? '' })}>
                                        適用
                                </button>
                        </Popup>
                )
        }
        const GroupToolbar = ({ v }: any) => {
                return (
                        <div className="flex items-center gap-5 rounded-[8px] bg-[#f9f9f9] px-4 py-3 shadow-[0_1px_6px_rgba(0,0,0,0.3)]" onClick={stop}>
                                <button className="flex items-center gap-3" onClick={() => void ai.toggle_collapsible({})}>
                                        <span className={'relative h-[14px] w-[34px] rounded-full transition-colors ' + (v.collapsible ? 'bg-[#9fa8db]' : 'bg-[#dbdce0]')}>
                                                <span className={'absolute -top-[3px] flex size-5 items-center justify-center rounded-full text-white transition-all ' + (v.collapsible ? 'left-[17px] bg-[#3f51b5]' : '-left-[3px] bg-[#5f6368]')}>
                                                        <Icon name={v.collapsible ? check : remove} size={12} />
                                                </span>
                                        </span>
                                        <span className="whitespace-nowrap text-[#3c4043]">折りたたみ可能</span>
                                </button>
                                <button className="text-[#5e5e5e] hover:text-[#202124]" onClick={() => void ai.copy_element({})}>
                                        <Icon name={contentCopy} size={20} />
                                </button>
                                <button className="text-[#5e5e5e] hover:text-[#202124]" onClick={() => void ai.remove_element({})}>
                                        <Icon name={deleteIcon} size={20} />
                                </button>
                        </div>
                )
        }
        const ImageToolbar = ({ v }: any) => {
                const fm = useClient(ai).formatMenu
                const alt = useRef<HTMLInputElement>(null)
                if (!v.src)
                        return (
                                <VBar>
                                        <ToolButton icon={contentCopy} title="複製" onClick={() => void ai.copy_element({})} />
                                        <ToolButton icon={deleteIcon} title="削除" onClick={() => void ai.remove_element({})} />
                                </VBar>
                        )
                return (
                        <VBar>
                                <ToolButton icon={linkIcon} on={fm === 'link'} title="リンクを挿入" onClick={() => void ai.open_format_menu({ id: fm === 'link' ? '' : 'link' })} />
                                <ToolButton icon={contentCopy} title="複製" onClick={() => void ai.copy_element({})} />
                                <ToolButton icon={deleteIcon} title="削除" onClick={() => void ai.remove_element({})} />
                                <ToolButton icon={moreHoriz} on={fm === 'imgmenu'} title="その他" onClick={() => void ai.open_format_menu({ id: fm === 'imgmenu' ? '' : 'imgmenu' })} />
                                {fm === 'link' && <LinkRow v={v} className="left-10 top-0" />}
                                {fm === 'imgmenu' && (
                                        <Popup className="left-10 top-9 w-[180px]">
                                                <MenuRow label="画像を置換" onClick={() => void ai.upload_element_image({})} />
                                                <MenuRow label="代替テキスト" onClick={() => void ai.open_format_menu({ id: 'alt' })} />
                                                <MenuRow label="説明を追加" onClick={() => void ai.add_caption({})} />
                                        </Popup>
                                )}
                                {fm === 'alt' && (
                                        <Popup className="left-10 top-16 flex w-[280px] items-center gap-2 px-3">
                                                <input ref={alt} autoFocus defaultValue={v.alt ?? ''} placeholder="代替テキスト" className="h-8 flex-1 border-b border-[#dbdce0] outline-none focus:border-[#3f51b5]" onKeyDown={(e: any) => e.key === 'Enter' && void ai.set_alt({ alt: e.target.value })} />
                                                <button className="text-[#3f51b5]" onClick={() => void ai.set_alt({ alt: alt.current?.value ?? '' })}>
                                                        適用
                                                </button>
                                        </Popup>
                                )}
                        </VBar>
                )
        }
        const CarouselToolbar = () => {
                const fm = useClient(ai).formatMenu
                return (
                        <VBar>
                                <ToolButton icon={contentCopy} title="複製" onClick={() => void ai.copy_element({})} />
                                <ToolButton icon={deleteIcon} title="削除" onClick={() => void ai.remove_element({})} />
                                <ToolButton icon={moreHoriz} on={fm === 'carmenu'} title="その他" onClick={() => void ai.open_format_menu({ id: fm === 'carmenu' ? '' : 'carmenu' })} />
                                {fm === 'carmenu' && (
                                        <Popup className="left-10 top-9 w-[200px]">
                                                <MenuRow label="画像を追加" onClick={() => void ai.upload_carousel_image({})} />
                                                <MenuRow label="画像を左に移動する" onClick={() => void ai.move_carousel_image({ dir: 'left' })} />
                                                <MenuRow label="画像を右に移動する" onClick={() => void ai.move_carousel_image({ dir: 'right' })} />
                                                <MenuRow label="画像を置換" onClick={() => void ai.replace_carousel_image({})} />
                                                <MenuRow label="画像を削除" onClick={() => void ai.remove_carousel_image({})} />
                                        </Popup>
                                )}
                        </VBar>
                )
        }
        const ButtonToolbar = ({ v }: any) => {
                const fm = useClient(ai).formatMenu
                const social = v.kind === 'social'
                const rows = (id: string, items: { id: string; label: string }[], cur: string, run: (m: any) => void, cls: string) =>
                        fm === id && (
                                <Popup className={cls}>
                                        {items.map((o) => (
                                                <MenuRow key={o.id} label={o.label} checked={cur === o.id} onClick={() => run(o)} />
                                        ))}
                                </Popup>
                        )
                return (
                        <HBar>
                                <Drop id="btnstyle" label={btnStyles.find((b) => b.id === (v.btn ?? 'fill'))?.label} width="w-[110px]" />
                                {social && <Drop id="scale" label={v.scale ?? '中'} width="w-[52px]" />}
                                {social && <Drop id="shape" label={socialShapes.find((o) => o.id === (v.shape ?? 'circle'))?.label} width="w-[86px]" />}
                                {social && <Drop id="tone" label={socialTones.find((o) => o.id === (v.tone ?? 'brand'))?.label} width="w-[104px]" />}
                                <ToolButton icon={editIcon} on={fm === 'link'} title="リンクを編集" onClick={() => void ai.open_format_menu({ id: fm === 'link' ? '' : 'link' })} />
                                <button className="flex h-8 items-center rounded px-1 text-[#3c4043] hover:bg-[#f1f3f4]" title="配置" onClick={() => void ai.open_format_menu({ id: fm === 'align' ? '' : 'align' })}>
                                        <Icon name={formatAlignLeft} size={20} />
                                        <Icon name={arrowDropDown} size={16} className="text-[#5e5e5e]" />
                                </button>
                                <ToolButton icon={contentCopy} title="複製" onClick={() => void ai.copy_element({})} />
                                <ToolButton icon={deleteIcon} title="削除" onClick={() => void ai.remove_element({})} />
                                {rows('btnstyle', btnStyles, v.btn ?? 'fill', (b) => void ai.set_button({ btn: b.id }), 'left-2 top-full mt-1 w-[130px]')}
                                {rows(
                                        'scale',
                                        socialScales.map((o) => ({ id: o, label: o })),
                                        v.scale ?? '中',
                                        (o) => void ai.set_social({ scale: o.id }),
                                        'left-[120px] top-full mt-1 w-[80px]',
                                )}
                                {rows('shape', socialShapes, v.shape ?? 'circle', (o) => void ai.set_social({ shape: o.id }), 'left-[176px] top-full mt-1 w-[110px]')}
                                {rows('tone', socialTones, v.tone ?? 'brand', (o) => void ai.set_social({ tone: o.id }), 'left-[262px] top-full mt-1 w-[130px]')}
                                {rows('align', aligns.slice(0, 3), v.align ?? 'left', (a) => void ai.set_format({ prop: 'align', value: a.id }), 'right-16 top-full mt-1 w-[130px]')}
                                {fm === 'link' && <LinkRow v={v} className="right-0 top-full mt-1" />}
                        </HBar>
                )
        }
        const TableToolbar = ({ v }: any) => {
                const rows = v.rows?.length ?? 0
                const cols = v.rows?.[0]?.length ?? 0
                return (
                        <HBar>
                                <ToolButton icon={remove} title="行を減らす" onClick={() => void ai.table_rows({ delta: -1 })} />
                                <span className="text-[12px] text-[#3c4043]">{rows} 行</span>
                                <ToolButton icon={add} title="行を増やす" onClick={() => void ai.table_rows({ delta: 1 })} />
                                <ToolButton icon={remove} title="列を減らす" onClick={() => void ai.table_cols({ delta: -1 })} />
                                <span className="text-[12px] text-[#3c4043]">{cols} 列</span>
                                <ToolButton icon={add} title="列を増やす" onClick={() => void ai.table_cols({ delta: 1 })} />
                                <ToolButton icon={contentCopy} title="複製" onClick={() => void ai.copy_element({})} />
                                <ToolButton icon={deleteIcon} title="削除" onClick={() => void ai.remove_element({})} />
                        </HBar>
                )
        }
        const SmallToolbar = () => {
                return (
                        <HBar>
                                <ToolButton icon={contentCopy} title="複製" onClick={() => void ai.copy_element({})} />
                                <ToolButton icon={deleteIcon} title="削除" onClick={() => void ai.remove_element({})} />
                        </HBar>
                )
        }
        const WidgetToolbar = ({ v }: any) => {
                const fm = useClient(ai).formatMenu
                return (
                        <HBar>
                                <ToolButton icon={editIcon} on={fm === 'link'} title="URL を設定" onClick={() => void ai.open_format_menu({ id: fm === 'link' ? '' : 'link' })} />
                                <ToolButton icon={contentCopy} title="複製" onClick={() => void ai.copy_element({})} />
                                <ToolButton icon={deleteIcon} title="削除" onClick={() => void ai.remove_element({})} />
                                {fm === 'link' && <LinkRow v={v} className="left-0 top-full mt-1" />}
                        </HBar>
                )
        }
        return { FormatDrop: Drop, LinkRow, GroupToolbar, ImageToolbar, CarouselToolbar, ButtonToolbar, TableToolbar, SmallToolbar, WidgetToolbar }
}
