import { atom, setAtom } from '../../../react'
import type { Point } from '../share/types'
export const drawerAtom = atom(false)
export const pointAtom = atom<Point | null>(null)
export const openDrawer = (e: any) => {
        e.stopPropagation()
        setAtom(drawerAtom, true)
}
export const closeDrawer = () => setAtom(drawerAtom, false)
export const atPoint = (e: any) => setAtom(pointAtom, { x: e.clientX, y: e.clientY })
export const noPoint = () => setAtom(pointAtom, null)
