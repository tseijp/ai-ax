import { atom } from '../utils/atom'
export const editAtom = atom('')
export const richAtom = atom<Record<string, any>>({})
export const syncedAtom = atom(false)
