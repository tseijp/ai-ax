import { useEffect, useRef } from 'react'
import { roam } from '@ai-ax/client-share'
import { useGrid } from './cell.tsx'

type Props = Record<string, any>

export const Menu = ({ kind, className, children }: Props) => {
        const { snap, dispatch } = useGrid()
        const root = useRef<HTMLDivElement>(null)
        const isOpen = snap.menu?.kind === kind
        useEffect(() => {
                if (!isOpen) return
                const close = () => void dispatch({ type: 'close' })
                const step = (e: KeyboardEvent) => roam(root.current, e)
                window.addEventListener('pointerdown', close)
                window.addEventListener('keydown', step, true)
                return () => (window.removeEventListener('pointerdown', close), window.removeEventListener('keydown', step, true))
        }, [isOpen])
        if (!isOpen) return null
        return (
                <div ref={root} data-part="menu" data-kind={kind} className={className} style={{ position: 'fixed', left: snap.menu!.x, top: snap.menu!.y, zIndex: 50 }} onPointerDown={(e) => e.stopPropagation()} onContextMenu={(e) => e.preventDefault()}>
                        {typeof children === 'function' ? children(snap.picked) : children}
                </div>
        )
}
