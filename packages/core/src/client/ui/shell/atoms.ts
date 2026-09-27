import { atom } from '../../react'
import type { Point } from '../share/types'
export const drawerAtom = atom(false)
export const pointAtom = atom<Point | null>(null)
