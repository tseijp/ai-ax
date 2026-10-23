import { theme } from './const'
export const fillOf = (i: number): string => {
        if (i === 0) return 'url(#ax-hatch)'
        if (i === 1) return theme.ink
        if (i === 2) return theme.soft
        if (i === 3) return 'url(#ax-dots)'
        if (i === 4) return 'url(#ax-cross)'
        return 'url(#ax-wave)'
}
export const strokeOf = (i: number): string => (i % 2 === 0 ? theme.ink : theme.mute)
export const dashOf = (i: number): string | undefined => (i >= 2 ? '4 3' : undefined)
export const Defs = () => (
        <defs>
                <pattern id="ax-hatch" width="5" height="5" patternUnits="userSpaceOnUse">
                        <rect width="5" height="5" fill={theme.paper} />
                        <path d="M0,5 L5,0" stroke={theme.ink} strokeWidth="1" />
                </pattern>
                <pattern id="ax-dots" width="5" height="5" patternUnits="userSpaceOnUse">
                        <rect width="5" height="5" fill={theme.paper} />
                        <circle cx="2.5" cy="2.5" r="1" fill={theme.ink} />
                </pattern>
                <pattern id="ax-cross" width="6" height="6" patternUnits="userSpaceOnUse">
                        <rect width="6" height="6" fill={theme.paper} />
                        <path d="M0,6 L6,0 M0,0 L6,6" stroke={theme.mute} strokeWidth="1" />
                </pattern>
                <pattern id="ax-wave" width="8" height="4" patternUnits="userSpaceOnUse">
                        <rect width="8" height="4" fill={theme.paper} />
                        <path d="M0,2 Q2,0 4,2 T8,2" stroke={theme.ink} strokeWidth="1" fill="none" />
                </pattern>
        </defs>
)
export const Swatch = ({ i, x, y, line }: { i: number; x: number; y: number; line?: boolean }) => (line ? <rect x={x} y={y + 4.5} width={11} height={1.8} fill={theme.ink} /> : <rect x={x} y={y} width={11} height={11} fill={fillOf(i)} stroke={theme.ink} strokeWidth={0.8} />)
