import type { ReactNode } from 'react'
export interface AppProps {
        drawer: boolean
        close: () => void
        dropRef?: any
        children: ReactNode
}
export const Frame = ({ drawer, close, dropRef, children }: AppProps) => (
        <div ref={dropRef} onClick={close} className="flex h-dvh overflow-hidden bg-white font-medium text-ink">
                {drawer && <div className="fixed inset-0 z-30 bg-black/30 md:hidden" onClick={close} />}
                {children}
        </div>
)
export const Main = ({ drop, from, children }: { drop?: string; from?: string; children: ReactNode }) => (
        <main data-drop={drop} data-drop-from={from} data-drop-scope="" className="flex min-w-0 flex-1 flex-col overflow-y-auto pt-14 [scrollbar-gutter:stable] md:pt-0">
                {children}
        </main>
)
