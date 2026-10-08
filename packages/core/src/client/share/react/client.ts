import { useEffect, useState } from 'react'
import type { Ai, Route } from '../../../types'
import type { ReactNode } from 'react'
export const useClient = <T extends object>(ai: T, route?: Route): T => {
        const [, bump] = useState(0)
        useEffect(() => {
                void import('../../index').then(({ client }) => client(ai, route))
                const map = (ai as Ai).data()
                const fn = () => bump((x: number) => x + 1)
                map.observe(fn)
                return () => map.unobserve(fn)
        }, [ai])
        return ai
}
export const Client = <T extends object>({ ai, route, children }: { ai: T; route?: Route; children: (ai: T) => ReactNode }): ReactNode => {
        return children(useClient(ai, route))
}
