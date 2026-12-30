import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { COMPILER } from '@ai-ax/client-db-share'
import { useCarry, useTurn } from '@ai-ax/client-share'
import { copied, createDraft, createPast, createView, pickedOf, pressed, released, richOf, select, textOf } from '@ai-ax/client-db-executor-dom-touch'
import { Text, aim, linked } from './text.tsx'
import type { Mark } from '@ai-ax/client-db-executor-dom-touch'
import type { Format } from './text.tsx'

type Props = Record<string, any>

interface Edit {
        text: string
        marks: Mark[]
        start: number
        stop: number
}

const _TURNED = 1000

const _Rich = ({ id, text = '', marks = [], live = false, placeholder = '', plain = false, line, style, onCommit, onFocus, ...rest }: Props) => {
        const root = useRef<HTMLDivElement>(null)
        const latest = useRef<Format>(() => {})
        const left = useRef<() => void>(() => {})
        const [isComposing, isFocused, away, timer] = [useRef(false), useRef(false), useRef(0), useRef<any>(0)]
        const [own, range] = [useRef<Edit | null>(null), useRef<[number, number]>([0, 0])]
        const [view] = useState(createView)
        const [{ past, draft }, setOwn] = useState<Record<string, any>>(() => ({ past: createPast(), draft: createDraft({ text, marks }) }))
        const [drawn, setDrawn] = useState<Edit | null>(null)
        const [answers, setAnswers] = useState(0)
        const held = (): Edit => own.current ?? { text, marks, start: 0, stop: 0 }
        const pick = () => void (isComposing.current || (range.current = pickedOf(root.current, range.current)))
        const now = () => ({ ...held(), start: range.current[0], stop: range.current[1] })
        const arm = () => {
                clearTimeout(timer.current)
                if (id === undefined || !isFocused.current || draft.isSending() || !draft.isDirty(held())) return
                timer.current = setTimeout(() => left.current(), draft.wait(Date.now()))
        }
        // @NOTE focus 中の要素は作り直さない。Mac の Chrome は focus 先の要素が変わると、IME が変換中の文字を破棄する。browser の 1 つの入力が終わってから描くように microtask で行う
        const draw = (isTyped = false) => queueMicrotask(() => {
                if (!root.current) return
                const isKept = view.isKept(root.current, held())
                if (!isKept) (view.restore(root.current), flushSync(() => setDrawn(held())), view.drew(root.current, held()))
                if (isFocused.current && !(isKept && isTyped)) select(root.current, held().start, held().stop)
        })
        const put = (next: Edit, isTyped = false) => {
                own.current = next
                range.current = [next.start, next.stop]
                root.current?.setAttribute('data-empty', String(next.text === ''))
                draw(isTyped)
                arm()
        }
        const hold = (edit: Edit) => ((own.current = edit), view.drew(root.current!, { text, marks }), setDrawn({ ...edit, text, marks }))
        const step = (next: Edit, at = 0) => (past.push(now(), at), put(next, at > 0))
        const arrive = () => {
                const moved = isComposing.current ? null : draft.came({ text, marks }, Date.now() - away.current < _TURNED)
                if (!own.current || !moved) return
                past.moved(moved)
                put(moved(now()))
        }
        const turned = (side: number) => {
                const found = past.turn(side, now())
                if (found) put(found)
                const isOwn = !!found || draft.isDirty(held())
                if (!isOwn) away.current = Date.now()
                return isOwn
        }
        const onInput = () => {
                if (isComposing.current) return
                const next = textOf(root.current!)
                const [start, stop] = pickedOf(root.current, [held().start, held().stop])
                step({ text: next, marks: COMPILER.seen('shifted', null, { ...held(), next, at: range.current[0] }), start, stop }, Date.now())
        }
        const onStart = (e: any) => ((isComposing.current = true), e.currentTarget.setAttribute('data-empty', 'false'))
        const onKeyDown = (e: any) => {
                const press = pressed(e)
                pick()
                if (plain && !press.composing && ['Enter', 'Escape'].includes(press.key)) return (e.preventDefault(), e.currentTarget.blur())
                const made = press.composing ? null : COMPILER.seen('keyed', null, { ...now(), ...press })
                if (made?.type === 'text') return plain || (e.preventDefault(), past.push(now(), 0), past.push(made.was, 0), put(made))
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
        const onCopy = (e: any) => (pick(), copied(e, held(), range.current))
        const onBlur = () => {
                left.current()
                Object.assign(isFocused, { current: false })
                past.clear()
        }
        const focus = (e: any) => (pick(), (isFocused.current = true), own.current || hold(now()), plain || aim((name, value) => latest.current(name, value)), onFocus?.(e))
        latest.current = (name, given) => {
                const [start, stop] = pickedOf(root.current, range.current)
                const on = held().marks.find(([from, to, it]) => name === 'link' && it === name && from <= start && to >= stop)
                const [value, from, to] = [linked(name, given, on?.[3]), on?.[0] ?? start, on?.[1] ?? stop]
                if (value === null) return
                Object.assign(isFocused, { current: true })
                if (name === 'link' && from === to) return value && step(COMPILER.seen('pasted', null, { ...held(), start, stop, found: { text: value, marks: [[0, value.length, name, value]] } }))
                step({ text: held().text, marks: COMPILER.seen('marked', null, { ...held(), start: from, stop: to, name, value }), start, stop })
        }
        left.current = () => {
                if (!isFocused.current || !draft.isDirty(held())) return
                const [was, now] = draft.send(held())
                past.settle()
                const done = (isKept: boolean) => (draft.done(was, isKept), setAnswers((count) => count + 1))
                void released().then(() => onCommit?.(now.text, now.marks, was)).then(() => done(true), (cause) => (done(false), Promise.reject(new Error(`入力を保存できませんでした: ${now.text}`, { cause }))))
        }
        useCarry((live && id) || '', () => isFocused.current && { edit: now(), own: { past, draft }, was: isFocused }, (came) => (setOwn(came.own), hold(came.edit), draw(), (came.was.current = false), (isFocused.current = true)))
        useEffect(() => () => (clearTimeout(timer.current), left.current()), [])
        useLayoutEffect(() => void (drawn && (view.drew(root.current!, drawn), draw())), [live])
        useLayoutEffect(() => (pick(), arrive(), arm()), [text, JSON.stringify(marks), answers])
        return (
                <div ref={root} data-part="rich" data-empty={held().text === ''} data-placeholder={placeholder} contentEditable={live} suppressContentEditableWarning onInput={onInput} onKeyDown={onKeyDown} onCopy={onCopy} onCut={onCopy} onPaste={onPaste} onBlur={onBlur} onCompositionStart={onStart} onCompositionEnd={() => ((isComposing.current = false), onInput(), arrive())} onKeyUp={pick} onMouseUp={pick} onFocus={focus} style={{ outline: 'none', whiteSpace: 'pre-wrap', overflowWrap: plain ? 'break-word' : 'anywhere', ...style }} {...rest}>
                        <Text text={drawn?.text ?? text} marks={drawn?.marks ?? marks} line={line} live={live} />
                </div>
        )
}

export const Rich = ({ id, ...rest }: Props) => <_Rich key={useTurn(id ?? '')} id={id} {...rest} />
