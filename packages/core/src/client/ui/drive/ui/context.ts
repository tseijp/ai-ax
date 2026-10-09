import { createContext, useContext } from 'react'
import type { Shell } from './shell'
import type { ShellSpec } from './types'
// @TODO REMOVE context
export interface ShellContextValue {
        ui: Shell
        spec: ShellSpec
}
export const ShellContext = createContext<ShellContextValue>(null as any)
export const useShell = () => useContext(ShellContext)
