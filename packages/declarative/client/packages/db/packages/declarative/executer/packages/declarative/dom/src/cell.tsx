import { useMemo, useState } from 'react'
import { dragEvent } from '@ai-ax/share'
import { SQUARE } from '@ai-ax/client-db-share'
import { spansOf } from '@ai-ax/client-db-executer-share'
import type { CSSProperties } from 'react'
import type { Dispatch, Edit } from '@ai-ax/client-db-share'

export interface Look {
        label: string
        head: string
        cell: string
        select: string
        editor: string
        handle: string
        mark: string
        asset: string
}

interface Spot {
        slot: number
        index: number
        box: CSSProperties
        look: Look
        dispatch: Dispatch
}

const _Handle = ({ index, width, look, dispatch }: { index: number; width: number; look: Look; dispatch: Dispatch }) => {
        const [grow, setGrow] = useState(0)
        const drag = useMemo(
                () =>
                        dragEvent(() => {
                                if (drag.isDragging) setGrow((drag.memo.grow = Math.round(drag.movement[0] / SQUARE)))
                                if (!drag.isDragEnd) return
                                dispatch({ type: 'resize', index, width: width + (drag.memo.grow ?? 0) })
                                setGrow((drag.memo.grow = 0))
                        }),
                [index, width],
        )
        return <div ref={drag.ref} data-part="handle" className={look.handle} style={{ position: 'absolute', right: 0, top: 0, height: '100%', touchAction: 'none', transform: `translateX(${grow * SQUARE}px)` }} />
}

const _Body = ({ text, marks, kind, look }: { text: string; marks?: any[][]; kind: string; look: Look }) => {
        if (kind === 'image' && text) return <img src={look.asset + text} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        return (
                <>
                        {spansOf(text, marks).map((span) => (
                                <span key={span.from} data-mark={span.names.join(' ')} className={span.names.length ? look.mark : undefined}>
                                        {span.text}
                                </span>
                        ))}
                </>
        )
}

export const Head = ({ name, width, kind, slot, index, box, look, dispatch }: Spot & { name: string; width: number; kind: string }) => (
        <div data-part="head" data-kind={kind} className={look.head} style={{ ...box, position: 'absolute' }} onPointerDown={() => void dispatch({ type: 'pick', slot, index })} onDoubleClick={() => void dispatch({ type: 'edit' })}>
                {name}
                <_Handle index={index} width={width} look={look} dispatch={dispatch} />
        </div>
)

export const Cell = ({ text, marks, fill, kind, slot, index, box, look, dispatch }: Spot & { text: string; marks?: any[][]; fill?: string; kind: string }) => (
        <div data-part="cell" data-kind={kind} className={look.cell} style={{ ...box, position: 'absolute', background: fill || undefined }} onPointerDown={() => void dispatch({ type: 'pick', slot, index })} onDoubleClick={() => void dispatch({ type: 'edit' })}>
                <_Body text={text} marks={marks} kind={kind} look={look} />
        </div>
)

export const Editor = ({ edit, box, look, dispatch }: { edit: Edit; box: CSSProperties; look: Look; dispatch: Dispatch }) => {
        const onType = (e: any) => void dispatch({ type: 'type', text: e.currentTarget.value, start: e.currentTarget.selectionStart ?? 0, stop: e.currentTarget.selectionEnd ?? 0 })
        return <input autoFocus data-part="editor" value={edit.text} onChange={onType} onSelect={onType} onBlur={() => void dispatch({ type: 'commit', dx: 0, dy: 0 })} className={look.editor} style={{ ...box, position: 'absolute' }} />
}
