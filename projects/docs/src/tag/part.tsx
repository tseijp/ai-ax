import { Print } from './print'
import { Shot } from './shot'
import type { ReactNode } from 'react'

interface PartProps {
        shot?: string
        label?: string
        alt?: string
        children?: ReactNode
}

export const Part = ({ shot, label, alt, children }: PartProps) => (
        <section className="ax-part">
                <Print className="ax-copy">
                        {label && <p className="ax-label">{label}</p>}
                        {children}
                </Print>
                {shot && <Shot name={shot} alt={alt} />}
        </section>
)
