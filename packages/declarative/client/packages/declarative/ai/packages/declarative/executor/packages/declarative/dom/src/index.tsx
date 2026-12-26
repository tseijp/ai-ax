import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { dragEvent, vec2 } from '@ai-ax/share'
import { fire, part, snap, useSnap } from '@ai-ax/client-share'
import { AREA } from '@ai-ax/client-ai-share'
import { Hints, Model, Models, Palette, Starters, Talk } from './list.tsx'
import { chatOf, stateOf } from './state.ts'

type Props = Record<string, any>

const _send = (event: Props) => fire(AREA, event)

const _on = (type: string) => (e: any) => (e.stopPropagation(), void _send({ type }))

const _Chat = ({ width = 376, left = 12, top = 12, bottom = 16, min = 180, children, ...rest }: Props) => {
        const { isOpen, place } = chatOf(useSnap())
        const style = { left: `calc(max(${left}px, 100vw - ${width + left}px) + ${place[0]}px)`, top: top + place[1], height: `max(${min}px, min(calc(100dvh - ${top + left}px), calc(100dvh - ${top + bottom + place[1]}px)))` }
        if (!isOpen) return null
        return (
                <aside data-part="chat" style={style} onClick={(e) => e.stopPropagation()} {...rest}>
                        {children}
                </aside>
        )
}

const _Grip = ({ children, ...rest }: Props) => {
        const drag = useMemo(() => {
                const move = () => {
                        const [x, y] = chatOf(snap()).place
                        const rect = drag.target.getBoundingClientRect()
                        if (!drag.isDragging) (vec2(x, y, drag.offset), (drag.memo.base = [rect.left - x, rect.top - y, rect.width, rect.height]))
                        _send({ type: 'move', offset: [drag.offset[0], drag.offset[1]], base: drag.memo.base, view: [window.innerWidth, window.innerHeight] })
                        vec2(chatOf(snap()).place[0], chatOf(snap()).place[1], drag.offset)
                }
                const drag: any = dragEvent(() => move())
                return Object.assign(drag, { fit: () => drag.target?.isConnected && !drag.active && move() })
        }, [])
        useEffect(() => (drag.fit(), window.addEventListener('resize', drag.fit), () => window.removeEventListener('resize', drag.fit)), [])
        return (
                <button data-part="chat-grip" ref={drag.ref} {...rest}>
                        {children}
                </button>
        )
}

const _Main = ({ children, ...rest }: Props) => {
        const { talk } = chatOf(useSnap())
        const ref = useRef<HTMLDivElement>(null)
        useEffect(() => void ref.current?.scrollTo(0, 9e9), [talk])
        return (
                <div data-part="chat-main" ref={ref} {...rest}>
                        {children}
                </div>
        )
}

const _Hello = ({ children, ...rest }: Props) => (chatOf(useSnap()).talk.length === 0 ? <div data-part="chat-hello" {...rest}>{children}</div> : null)

const _Typing = ({ children, ...rest }: Props) => {
        const { talk, isBusy } = chatOf(useSnap())
        return isBusy && talk[talk.length - 1]?.role === 'user' ? <div data-part="chat-typing" {...rest}>{children}</div> : null
}

const _Input = ({ children, line = 20, max = 6, ...rest }: Props) => {
        const { draft, isBusy } = chatOf(useSnap())
        const ref = useRef<HTMLTextAreaElement>(null)
        const onKeyDown = (e: any) => {
                const isComposing = e.nativeEvent.isComposing || e.keyCode === 229
                const isUsed = _send({ type: 'key', key: e.key, shift: e.shiftKey, composing: isComposing })
                const isEnter = e.key === 'Enter' && !e.shiftKey && !isComposing
                if (isUsed || isEnter) e.preventDefault()
        }
        useLayoutEffect(() => {
                const el = ref.current
                if (!el) return
                el.style.height = `${line}px`
                el.style.height = `${Math.min(Math.max(1, Math.round(el.scrollHeight / line)), max) * line}px`
        }, [draft])
        return <textarea data-part="chat-input" data-busy={isBusy} ref={ref} rows={1} value={draft} placeholder={typeof children === 'string' ? children : undefined} onChange={(e) => void _send({ type: 'draft', text: e.target.value })} onKeyDown={onKeyDown} {...rest} />
}

const _Send = ({ children, ...rest }: Props & { children: (state: string) => any }) => {
        const state = stateOf(chatOf(useSnap()))
        const types: Record<string, string> = { listen: 'listen', busy: 'stop', send: 'submit', mic: 'listen' }
        return (
                <button data-part="chat-send" data-state={state} onClick={_on(types[state])} {...rest}>
                        {children(state)}
                </button>
        )
}

const _Voice = ({ children, ...rest }: Props) => (
        <button data-part="chat-voice" data-on={chatOf(useSnap()).isVoice} onClick={_on('voice')} {...rest}>
                {children}
        </button>
)

const _Button = ({ children, type = 'toggle', ...rest }: Props) => (
        <button data-part={`chat-${type}`} onClick={_on(type)} {...rest}>
                {children}
        </button>
)

const _Close = (props: Props) => <_Button type="close" {...props} />

export const Chat = Object.assign(_Chat, { Button: _Button, Close: _Close, Grip: _Grip, Head: part('chat-head'), Main: _Main, Hello: _Hello, Starters, Talk, Typing: _Typing, Hints, Foot: part('chat-foot'), Palette, Input: _Input, Send: _Send, Model, Models, Voice: _Voice })
