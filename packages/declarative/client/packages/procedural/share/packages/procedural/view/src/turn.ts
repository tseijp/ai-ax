import { useEffect, useLayoutEffect, useRef } from 'react'

let _left: { id: string; kept: any } | null = null

export const useTurn = (id: string) => {
        const held = useRef<[id: string, turn: number]>([id, 0])
        if (held.current[0] !== id) held.current = [id, held.current[1] + Number(held.current[0] !== '')]
        return held.current[1]
}

export const useCarry = (id: string, give: () => any, got: (kept: any) => void) => {
        const held = useRef({ id, give })
        held.current = { id, give }
        useLayoutEffect(() => {
                const came = id && _left?.id === id ? _left.kept : null
                if (came) ((_left = null), got(came))
                return () => {
                        const kept = held.current.give()
                        if (kept) _left = { id: held.current.id, kept }
                }
        }, [])
        useEffect(() => () => void (_left = null), [])
}
