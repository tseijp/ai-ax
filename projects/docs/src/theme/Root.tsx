import { useEffect, useRef } from 'react'
import { press } from '../press'
import { Back } from '../tag/back'
import type { ReactNode } from 'react'

interface RootProps {
        children: ReactNode
}

const Root = ({ children }: RootProps) => {
        const ref = useRef<HTMLDivElement>(null)
        useEffect(() => press.boot(ref.current!), [])
        return (
                <>
                        {children}
                        <div className="ax-stage" ref={ref}>
                                <Back />
                        </div>
                </>
        )
}

export default Root
