import { useClient } from '../../react'
import { ReadSection } from '../../slide/ui/section'
import { PageContext } from '../../slide/ui/context'
import { closeLabel } from '../const'
import { RowContext } from './field'
import { ctx } from '../context'
export const RowInput = ({ pid, rid, sections }: { pid: string; rid: string; sections: (pid: string) => any[] }) => {
        useClient(ctx.ai)
        return (
                <PageContext.Provider value={pid}>
                        <RowContext.Provider value={rid}>
                                <div className="flex flex-col">
                                        {sections(pid).map((s: any) => (
                                                <ReadSection key={s.id} s={s} cols={12} />
                                        ))}
                                </div>
                        </RowContext.Provider>
                </PageContext.Provider>
        )
}
export const RowModal = ({ sections }: { sections: (pid: string) => any[] }) => {
        const ai = ctx.ai
        const { row, page } = useClient(ai)
        if (!row) return null
        const secs = sections(page)
        return (
                <div className="fixed inset-0 z-50">
                        <div className="absolute inset-0 bg-black/30" onClick={() => void ai.close_row()} />
                        <div className="absolute left-1/2 top-16 flex max-h-[calc(100dvh-128px)] w-[720px] max-w-[calc(100vw-24px)] -translate-x-1/2 flex-col rounded-xl border border-edge bg-white shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
                                <div className="min-h-0 flex-1 overflow-y-auto px-2">
                                        <RowInput pid={page} rid={row} sections={sections} />
                                        {secs.length === 0 && <p className="p-6 text-mute">記入欄がありません。ページを追加して記入欄を作成してください</p>}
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
