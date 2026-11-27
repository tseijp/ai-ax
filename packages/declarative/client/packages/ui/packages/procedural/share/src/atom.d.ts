import type { ReactNode } from 'react';
export declare const atom: <T>(initial: T) => {
    value: T;
    listeners: Set<(v: T) => void>;
};
export type Atom<T> = ReturnType<typeof atom<T>>;
export declare const setAtom: <T>(a: Atom<T>, v: T | ((p: T) => T)) => void;
export declare const useAtomValue: <T>(a: Atom<T>) => T;
export declare const useAtom: <T>(a: Atom<T>) => [T, (v: T) => void];
export declare const AtomValue: <T>({ atom, children }: {
    atom: Atom<T>;
    children: (v: T) => ReactNode;
}) => ReactNode;
