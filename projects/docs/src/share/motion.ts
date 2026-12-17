import { gsap } from 'gsap'

export const motion = () => gsap

export const canDraw = () => !!document.createElement('canvas').getContext('webgl2')

export const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
