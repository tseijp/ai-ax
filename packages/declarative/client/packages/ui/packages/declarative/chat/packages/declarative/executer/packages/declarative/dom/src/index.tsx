import { createWire } from '@ai-ax/client-ui-chat-executer-dom-wire'
import { fire, part, useSnap } from '@ai-ax/client-ui-share'
import { AREA } from '@ai-ax/client-ui-chat-share'
import type { ReactNode } from 'react'
import type { Talk } from '@ai-ax/client-ui-chat-share'

type Props = Record<string, any>

export const wire = createWire()

const _Chat = ({ children, ...rest }: Props) => (useSnap().chat ? <aside data-part="chat" onClick={(e) => e.stopPropagation()} {...rest}>{children}</aside> : null)

const _Main = ({ children, ...rest }: Props & { children: (turn: Talk) => ReactNode }) => (
        <div data-part="chat-main" {...rest}>
                {((useSnap().talk ?? []) as Talk[]).map((turn, at) => (
                        <div key={at} data-part="chat-turn" data-role={turn.role}>
                                {children(turn)}
                        </div>
                ))}
        </div>
)

const _Input = ({ children, ...rest }: Props) => {
        const { busy } = useSnap()
        const onKeyDown = (e: any) => {
                const sent = fire(AREA, { type: 'key', key: e.key, shift: e.shiftKey, composing: e.nativeEvent.isComposing, text: e.currentTarget.value })
                if (sent) (e.preventDefault(), (e.currentTarget.value = ''))
        }
        return <textarea data-part="chat-input" data-busy={!!busy} placeholder={typeof children === 'string' ? children : undefined} onKeyDown={onKeyDown} {...rest} />
}

export const Chat = Object.assign(_Chat, { Head: part('chat-head'), Main: _Main, Item: part('chat-item'), Tool: part('chat-tool', 'span'), Foot: part('chat-foot'), Input: Object.assign(_Input, { Head: part('chat-input-head'), Foot: part('chat-input-foot') }) })
