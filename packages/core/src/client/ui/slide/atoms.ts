import { atom } from '../react'
export const editAtom = atom('')
export const richAtom = atom<Record<string, any>>({})
export const syncedAtom = atom(false)
