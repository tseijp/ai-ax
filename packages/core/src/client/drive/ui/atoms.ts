import { atom, setAtom, useAtomValue } from '../../share/react'
import type { Point } from '../../share/atoms/types'
export const drawerAtom = atom(false)
export const pointAtom = atom<Point | null>(null)
export const checkedAtom = atom<string[]>([])
export const isDrawerOpen = () => drawerAtom.value
export const useDrawer = () => useAtomValue(drawerAtom)
export const usePoint = () => useAtomValue(pointAtom)
export const useChecked = () => useAtomValue(checkedAtom)
export const openDrawer = (e: any) => {
        e.stopPropagation()
        setAtom(drawerAtom, true)
}
export const closeDrawer = () => setAtom(drawerAtom, false)
export const atPoint = (e: any) => setAtom(pointAtom, { x: e.clientX, y: e.clientY })
export const noPoint = () => setAtom(pointAtom, null)
export const tick = (id: string) => (e: any) => {
        e.stopPropagation()
        setAtom(checkedAtom, (p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
}
export const tickAll = (ids: string[]) => (e: any) => {
        e.stopPropagation()
        setAtom(checkedAtom, (p) => (ids.every((x) => p.includes(x)) ? [] : ids))
}
