import { useEffect, useRef } from 'react'
import { press } from '../press'
import type { ReactNode } from 'react'

interface PrintProps {
        className?: string
        children?: ReactNode
}

export const Print = ({ className, children }: PrintProps) => {
        const ref = useRef<HTMLDivElement>(null)
        useEffect(() => press.add(ref.current!), [])
        return (
                <div className={className} ref={ref}>
                        {children}
                </div>
        )
}
