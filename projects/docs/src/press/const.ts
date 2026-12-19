export const LINE = 0.72

export const SPEED = 760

export const SHORT = 0.25

export const LONG = 1.5

export const END = Number.MAX_VALUE

export const CALM = '(prefers-reduced-motion: reduce)'

export const GLIDE = 0.6

export const STILL = 60

export const TAP = 4

export const KEYS: Record<string, number[]> = {
        ArrowLeft: [40, 0],
        ArrowRight: [-40, 0],
        ArrowUp: [0, 40],
        ArrowDown: [0, -40],
        PageUp: [0, 400],
        PageDown: [0, -400],
}

export const INPUTS = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll']
