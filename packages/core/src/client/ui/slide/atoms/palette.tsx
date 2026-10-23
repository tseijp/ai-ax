import { useRef } from 'react'
export interface Swatch {
        name: string
        value: string
}
const palette = [
        ['#000000', '#434343', '#666666', '#999999', '#b7b7b7', '#cccccc', '#d9d9d9', '#efefef', '#f3f3f3', '#ffffff'],
        ['#980000', '#ff0000', '#ff9900', '#ffff00', '#00ff00', '#00ffff', '#4a86e8', '#0000ff', '#9900ff', '#ff00ff'],
        ['#e6b8af', '#f4cccc', '#fce5cd', '#fff2cc', '#d9ead3', '#d0e0e3', '#c9daf8', '#cfe2f3', '#d9d2e9', '#ead1dc'],
        ['#dd7e6b', '#ea9999', '#f9cb9c', '#ffe599', '#b6d7a8', '#a2c4c9', '#a4c2f4', '#9fc5e8', '#b4a7d6', '#d5a6bd'],
        ['#cc4125', '#e06666', '#f6b26b', '#ffd966', '#93c47d', '#76a5af', '#6d9eeb', '#6fa8dc', '#8e7cc3', '#c27ba0'],
        ['#a61c00', '#cc0000', '#e69138', '#f1c232', '#6aa84f', '#45818e', '#3c78d8', '#3d85c6', '#674ea7', '#a64d79'],
        ['#85200c', '#990000', '#b45f06', '#bf9000', '#38761d', '#134f5c', '#1155cc', '#0b5394', '#351c75', '#741b47'],
        ['#5b0f00', '#660000', '#783f04', '#7f6000', '#274e13', '#0c343d', '#1c4587', '#073763', '#20124d', '#4c1130'],
].flat()
const isLight = (hex: string): boolean => {
        const n = parseInt(hex.replace('#', ''), 16)
        const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
        return (r * 299 + g * 587 + b * 114) / 1000 > 150
}
const Check = () => (
        <svg viewBox="0 0 24 24" className="size-[13px] fill-current">
                <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" />
        </svg>
)
const Cell = ({ color, title, on, onPick }: { color: string; title?: string; on: boolean; onPick: (c: string) => void }) => (
        <button title={title ?? color} className="flex size-[22px] items-center justify-center rounded-full border border-black/10 hover:scale-110" style={{ background: color, color: isLight(color) ? '#202124' : '#ffffff' }} onPointerDown={(e) => (e.preventDefault(), e.stopPropagation(), onPick(color))}>
                {on && <Check />}
        </button>
)
export const Palette = ({ value, customs = [], none, onPick, onAdd }: { value?: string; customs?: Swatch[]; none?: boolean; onPick: (color?: string) => void; onAdd?: (color: string) => void }) => {
        const input = useRef<HTMLInputElement>(null)
        return (
                <div className="w-[248px] px-2" onClick={(e) => e.stopPropagation()}>
                        {none && (
                                <button className="mb-2 flex h-8 w-full items-center justify-center rounded border border-[#dadce0] text-[13px] text-[#3c4043] hover:bg-[#f1f3f4]" onPointerDown={(e) => (e.preventDefault(), e.stopPropagation(), onPick(undefined))}>
                                        なし
                                </button>
                        )}
                        <div className="grid grid-cols-10 gap-[2px]">
                                {palette.map((c) => (
                                        <Cell key={c} color={c} on={value === c} onPick={onPick} />
                                ))}
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-[2px] border-t border-[#eeeeee] pt-2">
                                {customs.map((c, i) => (
                                        <Cell key={i} color={c.value} title={c.name} on={value === c.value} onPick={onPick} />
                                ))}
                                {onAdd && (
                                        <button title="カスタムの色を追加" className="relative flex size-[22px] items-center justify-center rounded-full border border-dashed border-[#9aa0a6] text-[#5f6368] hover:bg-[#f1f3f4]" onClick={(e) => (e.stopPropagation(), input.current?.click())}>
                                                <svg viewBox="0 0 24 24" className="size-[14px] fill-current">
                                                        <path d="M11 13H5v-2h6V5h2v6h6v2h-6v6h-2z" />
                                                </svg>
                                                <input ref={input} type="color" className="absolute inset-0 size-full cursor-pointer opacity-0" onClick={(e) => e.stopPropagation()} onChange={(e) => onAdd(e.target.value)} />
                                        </button>
                                )}
                        </div>
                </div>
        )
}
