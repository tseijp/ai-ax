import { useCallback, useEffect, useState } from 'react'
import type { Route } from './client'
import type { ReactNode } from 'react'
export const atom = <T>(initial: T) => ({ value: initial, listeners: new Set<(v: T) => void>() })
export type Atom<T> = ReturnType<typeof atom<T>>
export const setAtom = <T>(a: Atom<T>, v: T | ((p: T) => T)) => {
        if (typeof v === 'function') v = (v as (p: T) => T)(a.value)
        a.value = v
        a.listeners.forEach((fn) => fn(v))
}
export const useAtomValue = <T>(a: Atom<T>) => {
        const [value, set] = useState(() => a.value)
        useEffect(() => {
                const fn = (next: T) => set(next)
                a.listeners.add(fn)
                if (value !== a.value) set(a.value)
                return () => void a.listeners.delete(fn)
        }, [a])
        return value
}
export const useAtom = <T>(a: Atom<T>): [T, (v: T) => void] => {
        const value = useAtomValue(a)
        const set = useCallback((v: T) => setAtom(a, v), [a])
        return [value, set]
}
export const AtomValue = <T>({ atom, children }: { atom: Atom<T>; children: (v: T) => ReactNode }): ReactNode => {
        return children(useAtomValue(atom))
}
export const useClient = <T extends object>(ai: T, route?: Route): T => {
        const [, bump] = useState(0)
        useEffect(() => {
                let map: any
                let gone = false
                const fn = () => bump((x: number) => x + 1)
                const wire = () => {
                        if (gone) return
                        map = (ai as any).link.doc.getMap('tree')
                        map.observe(fn)
                        fn()
                }
                if ((ai as any).link) wire()
                else void import('./client').then(({ client }) => (client(ai, route), wire()))
                return () => {
                        gone = true
                        map?.unobserve(fn)
                }
        }, [ai])
        return ai
}
export const Client = <T extends object>({ ai, route, children }: { ai: T; route?: Route; children: (ai: T) => ReactNode }): ReactNode => {
        return children(useClient(ai, route))
}
