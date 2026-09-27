import { setAtom } from '../../react'
import { drawerAtom, pointAtom } from './atoms'
export const openDrawer = (e: any) => {
        e.stopPropagation()
        setAtom(drawerAtom, true)
}
export const closeDrawer = () => setAtom(drawerAtom, false)
export const atPoint = (e: any) => setAtom(pointAtom, { x: e.clientX, y: e.clientY })
export const noPoint = () => setAtom(pointAtom, null)
