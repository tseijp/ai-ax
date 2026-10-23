import { createContext, useContext } from 'react'
import { useAtomValue } from '../utils/react'
import { bootAtom } from './utils/boot'
import { readRoute } from './utils/url'
import type { Shell } from './utils/shell'
import type { ShellSpec } from './spec'
// @TODO REMOVE context
export interface ShellContextValue {
        ui: Shell
        spec: ShellSpec
}
export const ShellContext = createContext<ShellContextValue>(null as any)
export const useShell = () => useContext(ShellContext)
export const useFile = (ai: any): string => (useAtomValue(bootAtom) ? (ai.file ?? '') : readRoute().file)
export const useBoot = () => useAtomValue(bootAtom)
