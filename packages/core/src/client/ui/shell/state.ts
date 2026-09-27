import { useAtomValue } from '../../react'
import { drawerAtom, pointAtom } from './atoms'
export const isDrawerOpen = () => drawerAtom.value
export const useDrawer = () => useAtomValue(drawerAtom)
export const usePoint = () => useAtomValue(pointAtom)
