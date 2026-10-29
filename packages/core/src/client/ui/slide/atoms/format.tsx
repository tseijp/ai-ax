import { useLayoutEffect, useRef, useState } from 'react'
import { useAtomValue } from '../../utils/atom'
import { useClient } from '../../utils/client'
import { Divider, FitPopup, Icon, MenuRow, Modal, Popup, ToolButton } from '../../utils/atoms'
import { Palette } from './palette'
import { aligns, descriptions, emojis, fontFamilies, fontSizes, formatBtns, headings, headingSizes, spacings } from '../const'
import { arrowDropDown, contentCopy, deleteIcon, formatAlignLeft, formatClear, formatIndentDecrease, formatIndentIncrease, formatLineSpacing, formatListBulleted, formatListNumbered, formatStrikethrough, helpIcon, inkHighlighter, moreHoriz } from '../utils/icons'
import { richAtom } from '../atoms'
import { prev, stop } from '../../utils/atoms'
import type { Scope } from './context'
import { watchTrim } from '../utils/layout/utils/watch'
export const createFormat = (scope: Scope, parts: any) => {
        const { ai, input } = scope
        const { FormatDrop: Drop } = parts
        const LinkEdit = ({ v }: any) => {
                const all = input.pageLinks?.() ?? []
                const [url, setUrl] = useState(v.href ?? '')
                const [pagesOpen, setPagesOpen] = useState(false)
                const text = useRef<HTMLInputElement>(null)
                const apply = () => void ai.insert_link({ url, text: text.current?.value || undefined })
                return (
                        <FitPopup className="right-0 top-full mt-1 w-[320px] px-4 py-3">
                                <div className="text-[12px] text-[#5f6368]">テキスト</div>
                                <input ref={text} defaultValue={v.text ?? ''} placeholder="テキスト" className="mb-3 h-8 w-full border-b border-[#dbdce0] outline-none focus:border-[#3f51b5]" />
                                <div className="text-[12px] text-[#5f6368]">リンク</div>
                                <div className="relative flex items-center gap-2">
                                        <input autoFocus value={url} placeholder="リンクを検索するか、貼り付けます" className="h-8 flex-1 border-b border-[#dbdce0] outline-none focus:border-[#3f51b5]" onFocus={() => setPagesOpen(all.length > 0)} onChange={(e) => (setUrl(e.target.value), setPagesOpen(false))} onKeyDown={(e: any) => e.key === 'Enter' && apply()} />
                                        <button className="text-[#3f51b5]" onClick={apply}>
                                                適用
                                        </button>
                                        {pagesOpen && (
                                                <Popup className="left-0 top-9 z-40 max-h-[220px] w-[260px] overflow-y-auto">
                                                        <div className="flex h-9 items-center px-4 text-[12px] tracking-[0.8px] text-[#5e5e5e]">このファイル</div>
                                                        {all.map((p) => (
                                                                <MenuRow key={p.id} label={p.name} onClick={() => (setUrl(`/view/${p.id}`), setPagesOpen(false))} />
                                                        ))}
                                                </Popup>
                                        )}
                                </div>
                        </FitPopup>
                )
        }
        const GapModal = ({ v }: any) => {
                const line = useRef<HTMLInputElement>(null)
                const before = useRef<HTMLInputElement>(null)
                const after = useRef<HTMLInputElement>(null)
                const close = () => void ai.open_format_menu({ id: 'more' })
                const save = () => {
                        void ai.set_format({ prop: 'spacing', value: Number(line.current?.value) || 1 })
                        void ai.set_format({ prop: 'before', value: Number(before.current?.value) || 0 })
                        void ai.set_format({ prop: 'after', value: Number(after.current?.value) || 0 })
                        close()
                }
                const inputCls = 'mt-1 h-9 w-20 border-b border-[#dbdce0] text-center outline-none focus:border-[#3f51b5]'
                return (
                        <Modal onClose={close} className="w-[320px] p-6">
                                <div className="text-[18px] text-[#202124]">カスタムの間隔</div>
                                <div className="mt-5 text-[13px] text-[#5f6368]">行間隔</div>
                                <input ref={line} defaultValue={String(v.spacing ?? 1.03)} className={inputCls} />
                                <div className="mt-4 text-[13px] text-[#5f6368]">段落の間隔 (ポイント)</div>
                                <div className="mt-1 flex items-center gap-3">
                                        <span className="text-[13px] text-[#5f6368]">変更前</span>
                                        <input ref={before} defaultValue={String(v.before ?? 0)} className={inputCls} />
                                        <span className="ml-2 text-[13px] text-[#5f6368]">変更後</span>
                                        <input ref={after} defaultValue={String(v.after ?? 0)} className={inputCls} />
                                </div>
                                <div className="mt-6 flex justify-end gap-3">
                                        <button className="h-9 rounded-[4px] px-4 text-[#3f51b5]" onClick={close}>
                                                キャンセル
                                        </button>
                                        <button className="h-9 rounded-[4px] bg-[#3f51b5] px-5 text-white hover:bg-[#3a4cab]" onClick={save}>
                                                保存
                                        </button>
                                </div>
                        </Modal>
                )
        }
        const HelpPopup = () => (
                <FitPopup className="right-0 top-full mt-1 w-[360px] px-4 py-3">
                        <div className="mb-2 text-[13px] font-bold">表示形式</div>
                        {Object.entries(descriptions).map(([k, v]) => (
                                <p key={k} className="py-1 text-[12px] leading-5 text-[#3c4043]">
                                        <span className="font-bold">{k}</span> {v}
                                </p>
                        ))}
                </FitPopup>
        )
        const FormatToolbar = () => {
                const v = useAtomValue(richAtom)
                const fm = useClient(ai).formatMenu
                const customs = useClient(ai).colors ?? []
                const bar1 = useRef<HTMLDivElement>(null)
                const [hideN, setHideN] = useState(0)
                const pickColor = (value?: string) => (void ai.set_format({ prop: 'color', value }), void ai.open_format_menu({ id: '' }))
                const pickHighlight = (value?: string) => (void ai.set_format({ prop: 'highlight', value }), void ai.open_format_menu({ id: 'more' }))
                const addSwatch = (target: string, back: string) => (hex: string) => (void ai.add_color({ value: hex }), void ai.set_format({ prop: target as any, value: hex }), void ai.open_format_menu({ id: back }))
                const tool = (o: any) => <ToolButton key={o.id} icon={o.icon} on={o.toggle ? !!v[o.id] : fm === o.id} title={o.title} onClick={() => (o.toggle ? void ai.set_format({ prop: o.id as any }) : void ai.open_format_menu({ id: fm === o.id ? '' : o.id }))} />
                const shown = formatBtns.slice(0, formatBtns.length - hideN)
                const moved = formatBtns.slice(formatBtns.length - hideN)
                const row2 = ['more', 'align', 'spacing', 'highlight', 'gap'].includes(fm) || moved.some((o) => o.id === fm)
                const alignIcon = aligns.find((a) => a.id === (v.align ?? 'left'))?.icon ?? formatAlignLeft
                useLayoutEffect(() => watchTrim(bar1.current, formatBtns.length, setHideN), [])
                return (
                        <div className="relative" onClick={stop}>
                                <div ref={bar1} className="relative flex items-center gap-1 rounded-[8px] bg-white px-[1px] py-[2px] shadow-[0_1px_6px_rgba(0,0,0,0.3)] sm:px-2 sm:py-[6px]">
                                        <Drop id="heading" label={v.heading ?? '標準テキスト'} width="w-[110px]" />
                                        <Drop id="font" label={v.font ?? 'Open Sans'} width="w-[110px]" />
                                        <Drop id="size" label={String(v.size ?? headingSizes[v.heading ?? '標準テキスト'])} width="w-[56px]" />
                                        {shown.map(tool)}
                                        <ToolButton icon={contentCopy} title="複製" onClick={() => void ai.copy_element({})} />
                                        <ToolButton icon={deleteIcon} title="削除" onClick={() => void ai.remove_element({})} />
                                        <ToolButton icon={moreHoriz} on={row2} title="その他" onClick={() => void ai.open_format_menu({ id: row2 ? '' : 'more' })} />
                                        <ToolButton icon={helpIcon} on={fm === 'help'} title="表示形式" onClick={() => void ai.open_format_menu({ id: fm === 'help' ? '' : 'help' })} />
                                        {fm === 'heading' && (
                                                <Popup className="left-2 top-full mt-1 w-[170px]">
                                                        {headings.map((h) => (
                                                                <MenuRow key={h} label={<span style={{ fontSize: Math.min(headingSizes[h], 22) }}>{h}</span>} checked={(v.heading ?? '標準テキスト') === h} onClick={() => (void ai.set_format({ prop: 'heading', value: h }), void ai.open_format_menu({ id: '' }))} />
                                                        ))}
                                                </Popup>
                                        )}
                                        {fm === 'font' && (
                                                <Popup className="left-[120px] top-full mt-1 max-h-[280px] w-[180px] overflow-y-auto">
                                                        {fontFamilies.map((f) => (
                                                                <MenuRow key={f} label={<span style={{ fontFamily: f }}>{f}</span>} checked={(v.font ?? 'Open Sans') === f} onClick={() => (void ai.set_format({ prop: 'font', value: f }), void ai.open_format_menu({ id: '' }))} />
                                                        ))}
                                                </Popup>
                                        )}
                                        {fm === 'size' && (
                                                <Popup className="left-[230px] top-full mt-1 max-h-[280px] w-[90px] overflow-y-auto">
                                                        {fontSizes.map((n) => (
                                                                <MenuRow key={n} label={String(n)} checked={(v.size ?? headingSizes[v.heading ?? '標準テキスト']) === n} onClick={() => (void ai.set_format({ prop: 'size', value: n }), void ai.open_format_menu({ id: '' }))} />
                                                        ))}
                                                </Popup>
                                        )}
                                </div>
                                {row2 && (
                                        <div className="relative ml-auto mt-1 flex w-fit items-center gap-1 rounded-[8px] bg-white px-[1px] py-[2px] shadow-[0_1px_6px_rgba(0,0,0,0.3)] sm:px-2 sm:py-[6px]">
                                                {moved.map(tool)}
                                                <div className="relative">
                                                        <button className="flex h-8 items-center rounded px-1 text-[#3c4043] hover:bg-[#f1f3f4]" title="整列" onPointerDown={(e) => (prev(e), stop(e), void ai.open_format_menu({ id: fm === 'align' ? 'more' : 'align' }))} onClick={stop}>
                                                                <Icon name={alignIcon} size={20} />
                                                                <Icon name={arrowDropDown} size={16} className="text-[#5e5e5e]" />
                                                        </button>
                                                        {fm === 'align' && (
                                                                <FitPopup className="left-0 top-full mt-1 w-[150px]">
                                                                        {aligns.map((a) => (
                                                                                <MenuRow
                                                                                        key={a.id}
                                                                                        label={
                                                                                                <span className="flex items-center gap-3">
                                                                                                        <Icon name={a.icon} size={18} />
                                                                                                        {a.label}
                                                                                                </span>
                                                                                        }
                                                                                        checked={(v.align ?? 'left') === a.id}
                                                                                        onClick={() => (void ai.set_format({ prop: 'align', value: a.id }), void ai.open_format_menu({ id: 'more' }))}
                                                                                />
                                                                        ))}
                                                                </FitPopup>
                                                        )}
                                                </div>
                                                <ToolButton icon={formatListBulleted} on={v.list === 'bullet'} title="箇条書き" onClick={() => void ai.set_format({ prop: 'list', value: 'bullet' })} />
                                                <ToolButton icon={formatListNumbered} on={v.list === 'number'} title="番号付きリスト" onClick={() => void ai.set_format({ prop: 'list', value: 'number' })} />
                                                <div className="relative">
                                                        <ToolButton icon={formatLineSpacing} on={fm === 'spacing'} title="行間隔" onClick={() => void ai.open_format_menu({ id: fm === 'spacing' ? 'more' : 'spacing' })} />
                                                        {fm === 'spacing' && (
                                                                <FitPopup className="left-0 top-full mt-1 w-[230px]">
                                                                        {spacings.map((n) => (
                                                                                <MenuRow key={n} label={`${n} 行`} checked={(v.spacing ?? 1) === n} onClick={() => (void ai.set_format({ prop: 'spacing', value: n }), void ai.open_format_menu({ id: 'more' }))} />
                                                                        ))}
                                                                        <Divider className="my-1" />
                                                                        <MenuRow label="段落の前にスペースを追加" checked={!!v.before} onClick={() => (void ai.set_format({ prop: 'before', value: v.before ? 0 : 10 }), void ai.open_format_menu({ id: 'more' }))} />
                                                                        <MenuRow label="段落の後にスペースを追加" checked={!!v.after} onClick={() => (void ai.set_format({ prop: 'after', value: v.after ? 0 : 10 }), void ai.open_format_menu({ id: 'more' }))} />
                                                                        <MenuRow label="カスタムの間隔" onClick={() => void ai.open_format_menu({ id: 'gap' })} />
                                                                </FitPopup>
                                                        )}
                                                </div>
                                                <ToolButton icon={formatIndentIncrease} title="インデント増" onClick={() => void ai.set_format({ prop: 'indent', value: 1 })} />
                                                <ToolButton icon={formatIndentDecrease} title="インデント減" onClick={() => void ai.set_format({ prop: 'indent', value: -1 })} />
                                                <ToolButton icon={formatStrikethrough} on={!!v.strike} title="取り消し線" onClick={() => void ai.set_format({ prop: 'strike' })} />
                                                <ToolButton icon={inkHighlighter} on={fm === 'highlight' || !!v.highlight} title="ハイライト" onClick={() => void ai.open_format_menu({ id: fm === 'highlight' ? 'more' : 'highlight' })} />
                                                <ToolButton icon={formatClear} title="書式をクリア" onClick={() => void ai.set_format({ prop: 'clear' })} />
                                                {fm === 'highlight' && (
                                                        <Popup className="right-0 top-full mt-1 py-3">
                                                                <Palette value={v.highlight} customs={customs} none onPick={pickHighlight} onAdd={addSwatch('highlight', 'more')} />
                                                        </Popup>
                                                )}
                                        </div>
                                )}
                                {fm === 'color' && (
                                        <FitPopup className="right-0 top-full mt-1 py-3">
                                                <Palette value={v.color} customs={customs} onPick={pickColor} onAdd={addSwatch('color', '')} />
                                        </FitPopup>
                                )}
                                {fm === 'link' && <LinkEdit v={v} />}
                                {fm === 'help' && <HelpPopup />}
                                {fm === 'emoji' && (
                                        <FitPopup className="right-0 top-full mt-1 grid w-[264px] grid-cols-8 gap-1 px-3">
                                                {emojis.map((e) => (
                                                        <button key={e} className="flex size-7 items-center justify-center rounded text-[17px] hover:bg-[#f1f3f4]" onPointerDown={(ev) => (ev.preventDefault(), stop(ev), void ai.insert_text({ text: e }))} onClick={stop}>
                                                                {e}
                                                        </button>
                                                ))}
                                        </FitPopup>
                                )}
                                {fm === 'gap' && <GapModal v={v} />}
                        </div>
                )
        }
        return { FormatToolbar }
}
