import { atom, useAtomValue } from '../../react'
import type { Point } from '../share/types'
export const drawerAtom = atom(false)
export const pointAtom = atom<Point | null>(null)
export const isDrawerOpen = () => drawerAtom.value
export const useDrawer = () => useAtomValue(drawerAtom)
export const usePoint = () => useAtomValue(pointAtom)
