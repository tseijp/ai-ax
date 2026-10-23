import { useClient } from '../../utils/react'
import { closeLabel, noFieldLabel } from '../const'
import { RowContext } from './field'
import type { Scope } from '../context'
export const createInput = (scope: Scope, parts: any) => {
        const { ai, f, ui } = scope
        const RowInput = ({ pid, rid }: { pid: string; rid: string }) => {
                useClient(ai)
                return (
                        <RowContext.Provider value={rid}>
                                <div className="flex flex-col">{ui.render(pid)}</div>
                        </RowContext.Provider>
                )
        }
        const RowModal = () => {
                const { row, page } = useClient(ai)
                if (!row) return null
                const empty = f.fields(page).length === 0
                return (
                        <div className="fixed inset-0 z-50">
                                <div className="absolute inset-0 bg-black/30" onClick={() => void ai.close_row()} />
                                <div className="absolute left-1/2 top-16 flex max-h-[calc(100dvh-128px)] w-[720px] max-w-[calc(100vw-24px)] -translate-x-1/2 flex-col rounded-xl border border-edge bg-white shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
                                        <div className="min-h-0 flex-1 overflow-y-auto px-2">
                                                <RowInput pid={page} rid={row} />
                                                {empty && <p className="p-6 text-mute">{noFieldLabel}</p>}
                                        </div>
                                        <div className="flex h-12 shrink-0 items-center justify-end border-t border-line px-3">
                                                <button onClick={() => void ai.close_row()} className="h-9 rounded-lg px-6 font-bold hover:bg-band">
                                                        {closeLabel}
                                                </button>
                                        </div>
                                </div>
                        </div>
                )
        }
        return { RowInput, RowModal }
}
