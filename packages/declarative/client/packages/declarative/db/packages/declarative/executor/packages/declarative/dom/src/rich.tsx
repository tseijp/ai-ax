import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { COMPILER } from '@ai-ax/client-db-share'
import { useCarry, useTurn } from '@ai-ax/client-share'
import { copied, createDraft, createPast, pickedOf, pointAt, pressed, released, richOf, textOf } from '@ai-ax/client-db-executor-dom-touch'
import { Text, aim, linked } from './text.tsx'
import type { Mark } from '@ai-ax/client-db-executor-dom-touch'
import type { Format } from './text.tsx'

type Props = Record<string, any>

interface Edit {
        text: string
        marks: Mark[]
        start: number
        stop: number
        turn: number
}

const _TURNED = 1000

const _Rich = ({ id, text = '', marks = [], live = false, placeholder = '', plain = false, line, style, onCommit, onFocus, ...rest }: Props) => {
        const root = useRef<HTMLDivElement>(null)
        const latest = useRef<Format>(() => {})
        const left = useRef<() => void>(() => {})
        const [isComposing, isFocused, away] = [useRef(false), useRef(false), useRef(0)]
        const range = useRef<[number, number]>([0, 0])
        const [{ past, draft }, setOwn] = useState<Record<string, any>>(() => ({ past: createPast(), draft: createDraft({ text, marks }) }))
        const [edit, setEdit] = useState<Edit | null>(null)
        const [answers, setAnswers] = useState(0)
        const held: Edit = edit ?? { text, marks, start: 0, stop: 0, turn: 0 }
        const pick = () => void (isComposing.current || (range.current = pickedOf(root.current, range.current)))
        const now = () => ({ ...held, start: range.current[0], stop: range.current[1] })
        const step = (next: Omit<Edit, 'turn'>, at = 0) => (past.push(now(), at), setEdit({ ...next, turn: held.turn + 1 }))
        const turned = (side: number) => {
                const found = past.turn(side, now())
                if (found) setEdit({ ...(found as Edit), turn: held.turn + 1 })
                const isOwn = !!found || draft.isDirty(held)
                if (!isOwn) away.current = Date.now()
                return isOwn
        }
        const onInput = () => {
                const next = textOf(root.current!)
                const [start, stop] = pickedOf(root.current, [held.start, held.stop])
                if (!isComposing.current) step({ text: next, marks: COMPILER.seen('shifted', null, { ...held, next, at: range.current[0] }), start, stop }, Date.now())
        }
        const onKeyDown = (e: any) => {
                const press = pressed(e)
                pick()
                if (plain && !press.composing && ['Enter', 'Escape'].includes(press.key)) return (e.preventDefault(), e.currentTarget.blur())
                const made = press.composing ? null : COMPILER.seen('keyed', null, { ...now(), ...press })
                if (made?.type === 'text') return plain || (e.preventDefault(), past.push(now(), 0), past.push(made.was, 0), setEdit({ ...made, turn: held.turn + 1 }))
                if (!made || (made.type !== 'mark' && !turned(Number(made.type === 'redo')))) return
                if (made.type === 'mark' && !plain) latest.current(made.name, made.value)
                e.preventDefault()
        }
        const onPaste = (e: any) => {
                const [text, found] = [e.clipboardData.getData('text/plain'), plain ? null : richOf(e)]
                e.preventDefault()
                pick()
                if (found) return step(COMPILER.seen('pasted', null, { ...now(), found }))
                document.execCommand('insertText', false, plain ? text.trim().replace(/\s*\n\s*/g, ' ') : text)
        }
        const onCopy = (e: any) => (pick(), copied(e, held, range.current))
        const onBlur = () => {
                left.current()
                Object.assign(isFocused, { current: false })
                past.clear()
        }
        const focus = (e: any) => (pick(), (isFocused.current = true), setEdit((had) => had ?? now()), plain || aim((name, value) => latest.current(name, value)), onFocus?.(e))
        latest.current = (name, given) => {
                const [start, stop] = pickedOf(root.current, range.current)
                const on = held.marks.find(([from, to, it]) => name === 'link' && it === name && from <= start && to >= stop)
                const [value, from, to] = [linked(name, given, on?.[3]), on?.[0] ?? start, on?.[1] ?? stop]
                if (value === null) return
                Object.assign(isFocused, { current: true })
                if (name === 'link' && from === to) return value && step(COMPILER.seen('pasted', null, { ...held, start, stop, found: { text: value, marks: [[0, value.length, name, value]] } }))
                step({ text: held.text, marks: COMPILER.seen('marked', null, { ...held, start: from, stop: to, name, value }), start, stop })
        }
        left.current = () => {
                if (!isFocused.current || !draft.isDirty(held)) return
                const [was, now] = draft.send(held)
                past.settle()
                const done = (isKept: boolean) => (draft.done(was, isKept), setAnswers((count) => count + 1))
                void released().then(() => onCommit?.(now.text, now.marks, was)).then(() => done(true), (cause) => (done(false), Promise.reject(new Error(`入力を保存できませんでした: ${held.text}`, { cause }))))
        }
        useCarry((live && id) || '', () => isFocused.current && { edit: { ...now(), turn: 1 }, own: { past, draft }, was: isFocused }, (came) => (setOwn(came.own), setEdit(came.edit), (came.was.current = false), (isFocused.current = true)))
        useEffect(() => () => left.current(), [])
        useEffect(() => {
                const moved = isComposing.current ? null : draft.came({ text, marks }, Date.now() - away.current < _TURNED)
                if (!edit || !moved) return
                pick()
                past.moved(moved)
                setEdit({ ...moved(now()), turn: held.turn + 1 })
        }, [text, JSON.stringify(marks), held.turn, answers])
        useEffect(() => {
                if (id === undefined || !isFocused.current || draft.isSending() || !draft.isDirty(held)) return
                const timer = setTimeout(() => left.current(), draft.wait(Date.now()))
                return () => clearTimeout(timer)
        }, [held.turn, answers])
        useLayoutEffect(() => {
                const found = getSelection()
                const next = document.createRange()
                if (!edit || !root.current || !found || !isFocused.current) return
                next.setStart(...pointAt(root.current, edit.start))
                next.setEnd(...pointAt(root.current, edit.stop))
                root.current.focus({ preventScroll: true })
                found.removeAllRanges()
                found.addRange(next)
                range.current = [edit.start, edit.stop]
        }, [held.turn])
        return (
                <div key={held.turn} ref={root} data-part="rich" data-empty={held.text === ''} data-placeholder={placeholder} contentEditable={live} suppressContentEditableWarning onInput={onInput} onKeyDown={onKeyDown} onCopy={onCopy} onCut={onCopy} onPaste={onPaste} onBlur={onBlur} onCompositionStart={() => void (isComposing.current = true)} onCompositionEnd={() => ((isComposing.current = false), onInput())} onKeyUp={pick} onMouseUp={pick} onFocus={focus} style={{ outline: 'none', whiteSpace: 'pre-wrap', overflowWrap: plain ? 'break-word' : 'anywhere', ...style }} {...rest}>
                        <Text text={held.text} marks={held.marks} line={line} live={live} />
                </div>
        )
}

export const Rich = ({ id, ...rest }: Props) => <_Rich key={useTurn(id ?? '')} id={id} {...rest} />
