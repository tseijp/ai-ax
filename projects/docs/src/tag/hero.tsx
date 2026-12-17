import { Print } from './print'
import type { ReactNode } from 'react'

interface HeroProps {
        children?: ReactNode
}

export const Hero = ({ children }: HeroProps) => <Print className="ax-hero">{children}</Print>
