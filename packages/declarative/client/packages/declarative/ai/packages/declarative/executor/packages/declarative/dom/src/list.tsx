import { Fragment } from 'react'
import { fire, patch, useSnap } from '@ai-ax/client-share'
import { AREA, MODELS } from '@ai-ax/client-ai-share'
import { candsOf, chatOf, hintsOf, pickOf, startersOf } from './state.ts'
import type { ReactNode } from 'react'
import type { Command, Talk as Turn } from '@ai-ax/client-ai-share'

type Props = Record<string, any>

type Each<T> = { children: (item: T, isPicked: boolean) => ReactNode }

const _run = (name: string) => (e: any) => (e.stopPropagation(), void fire(AREA, { type: 'command', name }))

const _List = ({ name, commands, picked = -1, item, children, ...rest }: Props & Each<Command> & { commands: Command[] }) => {
        if (commands.length === 0) return null
        return (
                <div data-part={name} {...rest}>
                        {commands.map((command, at) => (
                                <button key={`${command.name}-${at}`} data-part={`${name}-item`} data-picked={at === picked} className={item} onClick={_run(command.name)}>
                                        {children(command, at === picked)}
                                </button>
                        ))}
                </div>
        )
}

export const Talk = ({ children }: { children: (turn: Turn, at: number) => ReactNode }) => (
        <>
                {chatOf(useSnap()).talk.map((turn, at) => (
                        <Fragment key={at}>{children(turn, at)}</Fragment>
                ))}
        </>
)

export const Starters = ({ max = 6, skip = '', ...rest }: Props & Each<Command>) => <_List name="chat-starters" commands={startersOf(chatOf(useSnap()), skip.split(' '), max)} {...rest} />

export const Hints = (props: Props & Each<Command>) => <_List name="chat-hints" commands={hintsOf(chatOf(useSnap()))} {...props} />

export const Palette = (props: Props & Each<Command>) => {
        const chat = chatOf(useSnap())
        return <_List name="chat-palette" commands={candsOf(chat)} picked={pickOf(chat)} {...props} />
}

export const Model = (props: Props) => {
        const { model } = chatOf(useSnap())
        return (
                <span data-part="chat-model" {...props}>
                        {(MODELS.find(({ id }) => id === model) ?? MODELS[0]).label}
                </span>
        )
}

export const Models = ({ item, children, ...rest }: Props & Each<(typeof MODELS)[number]>) => {
        const { model } = chatOf(useSnap())
        const pick = (id: string) => () => (fire(AREA, { type: 'model', model: id }), patch({ menu: '' }))
        return (
                <div data-part="chat-models" {...rest}>
                        {MODELS.map((found) => (
                                <button key={found.id} data-part="chat-models-item" data-picked={found.id === model} className={item} onClick={pick(found.id)}>
                                        {children(found, found.id === model)}
                                </button>
                        ))}
                </div>
        )
}
