export const keyOf = ({ key, meta, shift }: { key: string; meta: boolean; shift: boolean }) => {
        const lower = key.toLowerCase()
        if (key === 'Escape') return 'close'
        if (meta && lower === 'z') return shift ? 'redo' : 'undo'
        if (meta && lower === 'y') return 'redo'
        return ''
}
