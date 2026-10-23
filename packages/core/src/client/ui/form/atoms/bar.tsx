import { useClient } from '../../utils/react'
import { BarButton, DropButton, HBar, MenuRow, Popup, ToolButton, asking } from '../../utils/atoms'
import { choosy } from '../../excel'
import { fieldKinds, fieldLabel, nameLabel, optionsAsk, optionsLabel, requiredLabel, titleAsk } from '../const'
import { contentCopy, deleteIcon } from '../icons'
import type { Scope } from '../context'
export const createBar = (scope: Scope, parts: any) => {
        const { ai, f } = scope
        const FieldBar = ({ v, itemKey }: { v: any; itemKey: string }) => {
                const fm = useClient(ai).fieldMenu
                const patch = (p: any) => void f.input.patch(ai, itemKey, p)
                return (
                        <HBar>
                                <DropButton label={fieldLabel[v.field] ?? v.field} width="max-w-[160px]" open={fm === 'kind'} onFlip={() => void ai.open_field_menu({ id: fm === 'kind' ? '' : 'kind' })} />
                                <BarButton label={v.title || nameLabel} cls="max-w-[200px] truncate" onClick={() => asking(titleAsk, v.title ?? '', (t) => patch({ title: t }))} />
                                {choosy(v.field) && <BarButton label={optionsLabel} onClick={() => asking(optionsAsk, (v.options ?? []).join(', '), (t) => patch({ options: t.split(/[,、]/).map((x: string) => x.trim()).filter(Boolean) }))} />}
                                <BarButton label={requiredLabel} on={!!v.required} onClick={() => patch({ required: !v.required })} />
                                <ToolButton icon={contentCopy} title="複製" onClick={() => void f.input.copy(ai, itemKey)} />
                                <ToolButton icon={deleteIcon} title="削除" onClick={() => void ai.remove_field({ field: v.id })} />
                                {fm === 'kind' && (
                                        <Popup className="left-2 top-full mt-1 max-h-[320px] w-[200px] overflow-y-auto">
                                                {fieldKinds.map((k) => (
                                                        <MenuRow key={k.id} label={k.label} checked={v.field === k.id} onClick={() => (patch({ field: k.id }), void ai.open_field_menu({ id: '' }))} />
                                                ))}
                                        </Popup>
                                )}
                        </HBar>
                )
        }
        return { FieldBar }
}
