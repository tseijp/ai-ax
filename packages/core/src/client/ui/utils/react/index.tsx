import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { watchWidth } from '../event'
import type { ReactNode } from 'react'
import type { Ai, Route } from 'ai-ax'
export const atom = <T,>(initial: T) => ({ value: initial, listeners: new Set<(v: T) => void>() })
export type Atom<T> = ReturnType<typeof atom<T>>
export const setAtom = <T,>(a: Atom<T>, v: T | ((p: T) => T)) => {
        if (typeof v === 'function') v = (v as (p: T) => T)(a.value)
        a.value = v
        a.listeners.forEach((fn) => fn(v))
}
export const useAtomValue = <T,>(a: Atom<T>) => {
        const [value, set] = useState(() => a.value)
        useEffect(() => {
                const fn = (next: T) => set(next)
                a.listeners.add(fn)
                if (value !== a.value) set(a.value)
                return () => void a.listeners.delete(fn)
        }, [a])
        return value
}
export const useAtom = <T,>(a: Atom<T>): [T, (v: T) => void] => {
        const value = useAtomValue(a)
        const set = useCallback((v: T) => setAtom(a, v), [a])
        return [value, set]
}
export const AtomValue = <T,>({ atom, children }: { atom: Atom<T>; children: (v: T) => ReactNode }): ReactNode => {
        return children(useAtomValue(atom))
}
export const useClient = <T extends object>(ai: T, route?: Route): T => {
        const [, bump] = useState(0)
        useEffect(() => {
                void import('../../../index').then(({ client }) => client(ai, route))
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
export const useWidth = <T extends HTMLElement = HTMLDivElement>() => {
        const ref = useRef<T>(null)
        const [w, setW] = useState(0)
        useLayoutEffect(() => watchWidth(ref.current, setW), [])
        return { ref, w }
}
