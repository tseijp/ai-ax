import { useEffect, useRef } from 'react'
import { press } from '../press'
import type { ReactNode } from 'react'

interface RootProps {
        children: ReactNode
}

const Root = ({ children }: RootProps) => {
        const ref = useRef<HTMLDivElement>(null)
        useEffect(() => press.boot(ref.current!), [])
        return (
                <>
                        <div className="ax-stage" ref={ref} aria-hidden="true" />
                        {children}
                </>
        )
}

export default Root
