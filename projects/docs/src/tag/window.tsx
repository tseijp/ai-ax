import { useLayoutEffect, useRef } from 'react'
import { press } from '../press'
import type { ReactNode } from 'react'

interface WindowProps {
        isWide?: boolean
        children?: ReactNode
}

export const Window = ({ isWide = false, children }: WindowProps) => {
        const ref = useRef<HTMLElement>(null)
        useLayoutEffect(() => {
                press.host(ref.current)
                return () => press.host(null)
        }, [])
        return (
                <div className="ax-slot">
                        <main className={isWide ? 'ax-window ax-wide' : 'ax-window'} ref={ref} tabIndex={-1}>
                                {children}
                        </main>
                </div>
        )
}
