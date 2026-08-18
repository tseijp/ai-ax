// @MEMO Unified logic with projects/*/src/utils/share/atom.tsx (全 service 同一コード)
import { useState, useEffect, useCallback } from 'react'
import type { ReactNode } from 'react'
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
type Atoms<T, A extends readonly any[]> = [Atom<T>, ...{ [K in keyof A]: Atom<A[K]> }]
export const AtomValues = <T, A extends readonly any[]>({ atoms, children, memo }: { atoms: Atoms<T, A>; children: (...v: [T, ...A]) => ReactNode; memo?: [T, ...A] }): ReactNode => {
        const [head, ...rest] = atoms
        if (!head) return children(...memo!)
        const v = useAtomValue(head) // @ts-ignore
        return <AtomValues atoms={rest} children={children} memo={[...(memo ?? []), v]} />
}
