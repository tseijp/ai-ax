import { emptyLabel, grid } from '../const'
import { Strip } from './band'
import type { ReactNode } from 'react'
export const Suggest = ({ count, children }: { count: number; children: ReactNode }) => {
        if (count === 0) return null
        return (
                <Strip count={count} min={grid.suggest} cls="shrink-0 pt-7 -mb-2">
                        {children}
                </Strip>
        )
}
export const Explore = ({ suggest, filter, tiled, empty, children }: { suggest: ReactNode; filter: ReactNode; tiled: boolean; empty: boolean; children: ReactNode }) => (
        <div className="flex flex-1 flex-col px-4 pb-10 md:pl-7 md:pr-9">
                {suggest}
                {filter}
                {!tiled && children}
                {tiled && (
                        <div className="mt-3 grid gap-3" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${grid.suggest}px, 1fr))` }}>
                                {children}
                        </div>
                )}
                {empty && <p className="pt-8 text-mute">{emptyLabel}</p>}
        </div>
)
