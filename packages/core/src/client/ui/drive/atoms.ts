import { atom, setAtom, useAtomValue } from '../utils/atom'
import type { Point } from '../utils/atoms'
export const createAtoms = () => {
        const drawer = atom(false)
        const point = atom<Point | null>(null)
        const checked = atom<string[]>([])
        const isDrawerOpen = () => drawer.value
        const useDrawer = () => useAtomValue(drawer)
        const usePoint = () => useAtomValue(point)
        const useChecked = () => useAtomValue(checked)
        const openDrawer = (e: any) => {
                e.stopPropagation()
                setAtom(drawer, true)
        }
        const closeDrawer = () => setAtom(drawer, false)
        const atPoint = (e: any) => setAtom(point, { x: e.clientX, y: e.clientY })
        const noPoint = () => setAtom(point, null)
        const pointOf = () => point.value
        const tick = (id: string) => (e: any) => {
                e.stopPropagation()
                setAtom(checked, (p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
        }
        const tickAll = (ids: string[]) => (e: any) => {
                e.stopPropagation()
                setAtom(checked, (p) => (ids.every((x) => p.includes(x)) ? [] : ids))
        }
        return { isDrawerOpen, useDrawer, usePoint, useChecked, openDrawer, closeDrawer, atPoint, noPoint, pointOf, tick, tickAll }
}
export type Atoms = ReturnType<typeof createAtoms>
