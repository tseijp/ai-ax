import { useClient } from '../../utils/client'
import { BarButton, DropButton, HBar, MenuRow, Popup, ToolButton, asking, confirm } from '../../utils/atoms'
import { choosy } from '../../excel'
import { fieldKinds, fieldLabel, nameLabel, optionsAsk, optionsLabel, removeAsk, requiredLabel, titleAsk } from '../const'
import { contentCopy, deleteIcon } from '../icons'
import type { Scope } from '../context'
export const createBar = (scope: Scope, parts: any) => {
        const { ai, f, ui } = scope
        const FieldBar = ({ v, itemKey }: { v: any; itemKey: string }) => {
                const { fieldMenu: fm, page } = useClient(ai)
                const patch = (p: any) => void f.input.patch(ai, itemKey, p)
                const filled = f.filled(v.id, page)
                const remove = () => (filled === 0 || confirm(removeAsk(filled))) && void ai.remove_field({ field: v.id })
                const Format = ui.Format
                return (
                        <div className="flex flex-col items-start gap-1">
                                {v.field === 'text' && Format && <Format />}
                                <HBar>
                                        <DropButton label={fieldLabel[v.field] ?? v.field} width="max-w-[160px]" open={fm === 'kind'} onFlip={() => void ai.open_field_menu({ id: fm === 'kind' ? '' : 'kind' })} />
                                        <BarButton label={v.title || nameLabel} cls="max-w-[200px] truncate" onClick={() => asking(titleAsk, v.title ?? '', (t) => patch({ title: t }))} />
                                        {choosy(v.field) && (
                                                <BarButton
                                                        label={optionsLabel}
                                                        onClick={() =>
                                                                asking(optionsAsk, (v.options ?? []).join(', '), (t) =>
                                                                        patch({
                                                                                options: t
                                                                                        .split(/[,、]/)
                                                                                        .map((x: string) => x.trim())
                                                                                        .filter(Boolean),
                                                                        }),
                                                                )
                                                        }
                                                />
                                        )}
                                        <BarButton label={requiredLabel} on={!!v.required} onClick={() => patch({ required: !v.required })} />
                                        <ToolButton icon={contentCopy} title="複製" onClick={() => void f.input.copy(ai, itemKey)} />
                                        <ToolButton icon={deleteIcon} title="削除" onClick={remove} />
                                        {fm === 'kind' && (
                                                <Popup className="left-2 top-full mt-1 max-h-[320px] w-[200px] overflow-y-auto">
                                                        {fieldKinds.map((k) => (
                                                                <MenuRow key={k.id} label={k.label} checked={v.field === k.id} onClick={() => (patch({ field: k.id }), void ai.open_field_menu({ id: '' }))} />
                                                        ))}
                                                </Popup>
                                        )}
                                </HBar>
                        </div>
                )
        }
        return { FieldBar }
}
