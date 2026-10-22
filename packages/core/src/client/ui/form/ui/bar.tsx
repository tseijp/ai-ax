import { useClient } from '../../react'
import { Icon } from '../../atoms'
import { HBar, MenuRow, Popup, ToolButton } from '../../slide/ui/atoms'
import { contentCopy, deleteIcon, arrowDropDown } from '../../slide/icons'
import { fieldKinds, fieldLabel } from '../const'
import { check } from '../../excel/icons'
import { ctx } from '../context'
const ask = (label: string, cur: string, run: (v: string) => void) => () => {
        const v = window.prompt(label, cur)
        if (v !== null) run(v)
}
export const FieldBar = ({ v, itemKey }: { v: any; itemKey: string }) => {
        const ai = ctx.ai
        const fm = useClient(ai).formatMenu
        const choosy = v.field === 'select' || v.field === 'multi' || v.field === 'radio'
        const patch = (p: any) => void ai.set_item({ id: itemKey, patch: p })
        return (
                <HBar>
                        <button className="flex h-8 max-w-[160px] items-center gap-1 rounded px-2 text-[#3c4043] hover:bg-[#f1f3f4]" onPointerDown={(e) => (e.preventDefault(), e.stopPropagation(), void ai.open_format_menu({ id: fm === 'field' ? '' : 'field' }))}>
                                <span className="truncate">{fieldLabel[v.field] ?? v.field}</span>
                                <Icon name={arrowDropDown} size={18} className="text-[#5e5e5e]" />
                        </button>
                        <button className="flex h-8 max-w-[200px] items-center rounded px-2 text-[#3c4043] hover:bg-[#f1f3f4]" onPointerDown={(e) => (e.preventDefault(), e.stopPropagation(), ask('記入欄の名前', v.title ?? '', (t) => patch({ title: t }))())}>
                                <span className="truncate">{v.title || '名前'}</span>
                        </button>
                        {choosy && (
                                <button className="flex h-8 items-center rounded px-2 text-[#3c4043] hover:bg-[#f1f3f4]" onPointerDown={(e) => (e.preventDefault(), e.stopPropagation(), ask('選択肢 (カンマ区切り)', (v.options ?? []).join(', '), (t) => patch({ options: t.split(/[,、]/).map((x: string) => x.trim()).filter(Boolean) }))())}>
                                        選択肢
                                </button>
                        )}
                        <button className={`flex h-8 items-center gap-1 rounded px-2 text-[#3c4043] hover:bg-[#f1f3f4] ${v.required ? 'bg-[#e8eaed]' : ''}`} onPointerDown={(e) => (e.preventDefault(), e.stopPropagation(), patch({ required: !v.required }))}>
                                {v.required && <Icon name={check} size={14} />}
                                必須
                        </button>
                        <ToolButton icon={contentCopy} title="複製" onClick={() => void ai.copy_element({})} />
                        <ToolButton icon={deleteIcon} title="削除" onClick={() => void ai.remove_element({})} />
                        {fm === 'field' && (
                                <Popup className="left-2 top-full mt-1 max-h-[320px] w-[200px] overflow-y-auto">
                                        {fieldKinds.map((k) => (
                                                <MenuRow key={k.id} label={k.label} checked={v.field === k.id} onClick={() => (patch({ field: k.id }), void ai.open_format_menu({ id: '' }))} />
                                        ))}
                                </Popup>
                        )}
                </HBar>
        )
}
