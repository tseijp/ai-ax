import type { Theme } from './types'
export const theme: Theme = { ink: '#1f1f21', body: '#1f1f21', mute: '#8b8b8b', line: '#d9d9d9', grid: '#ececec', card: '#fafafa', band: '#f1f1f1', soft: '#b8b8b8', paper: '#ffffff', font: "'Noto Sans JP', 'Roboto', system-ui, sans-serif" }
export const slidePaper = { width: 1280, height: 720, pad: 57 }
export const rowPitch = 29
export const headSize = 11
export const bodySize = 13
export const titleSize = 28
export const leadSize = 13.5
export const ticks = 7
export const chartKinds = [
        { id: 'column', label: '縦棒' },
        { id: 'bar', label: '横棒' },
        { id: 'line', label: '折れ線' },
        { id: 'area', label: '面' },
        { id: 'pie', label: '円' },
        { id: 'scatter', label: '散布図' },
]
export const legendMenu = [
        { id: 'right', label: '右' },
        { id: 'bottom', label: '下' },
        { id: 'none', label: 'なし' },
]
export const patterns = ['hatch', 'solid', 'soft', 'dots', 'cross', 'wave']
export const chartLabel = 'グラフ'
export const tableLabel = '表'
