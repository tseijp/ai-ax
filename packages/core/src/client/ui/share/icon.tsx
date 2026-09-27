import type { ReactNode } from 'react'
export interface IconProps {
        name: string
        size?: number
        color?: string
        className?: string
}
export const Icon = ({ name, size = 20, color, className = '' }: IconProps) => (
        <span className={`inline-block shrink-0 [&>svg]:h-full [&>svg]:w-full [&>svg]:fill-current ${className}`} style={{ width: size, height: size, color }} dangerouslySetInnerHTML={{ __html: name }} />
)
export const stop = <T extends { stopPropagation: () => void }>(e: T) => e.stopPropagation()
export const prev = <T extends { preventDefault: () => void }>(e: T) => e.preventDefault()
export const Slot = ({ show, children }: { show?: boolean; children: ReactNode }) => (show ? <>{children}</> : null)
