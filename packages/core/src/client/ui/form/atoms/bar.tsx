import { BarButton, DropButton, HBar, MenuRow, Popup, ToolButton, asking, confirm } from '../../utils/atoms'
import { choosy } from '../../excel'
import { fieldKinds, fieldLabel, nameLabel, optionsAsk, optionsLabel, removeAsk, requiredLabel, titleAsk } from '../const'
import { contentCopy, deleteIcon } from '../icons'
import type { ComponentType } from 'react'
export interface BarProps {
        v: any
        menu: string
        filled: number
        Format?: ComponentType
        patch: (p: any) => void
        copy: () => void
        remove: () => void
        openMenu: (id: string) => void
}
export const Bar = ({ v, menu, filled, Format, patch, copy, remove, openMenu }: BarProps) => {
        const ask = () => (filled === 0 || confirm(removeAsk(filled))) && remove()
        return (
                <div className="flex flex-col items-start gap-1">
                        {v.field === 'text' && Format && <Format />}
                        <HBar>
                                <DropButton label={fieldLabel[v.field] ?? v.field} width="max-w-[160px]" open={menu === 'kind'} onFlip={() => openMenu(menu === 'kind' ? '' : 'kind')} />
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
                                <ToolButton icon={contentCopy} title="複製" onClick={copy} />
                                <ToolButton icon={deleteIcon} title="削除" onClick={ask} />
                                {menu === 'kind' && (
                                        <Popup className="left-2 top-full mt-1 max-h-[320px] w-[200px] overflow-y-auto">
                                                {fieldKinds.map((k) => (
                                                        <MenuRow key={k.id} label={k.label} checked={v.field === k.id} onClick={() => (patch({ field: k.id }), openMenu(''))} />
                                                ))}
                                        </Popup>
                                )}
                        </HBar>
                </div>
        )
}
