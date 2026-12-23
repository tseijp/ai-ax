import { createElement, useSyncExternalStore } from 'react'
import { Cells, Editor, Heads, Letters, Menu, Numbers, Rich, Select, Text, Tool, View, createExecutor, format } from '@ai-ax/client-db-executor'
import { COMPILER } from '@ai-ax/client-db-share'
import type { ReactNode } from 'react'
import type { Event, Input } from '@ai-ax/client-db-share'

export const Sheet = { Letters, Numbers, Heads, Cells, Select, Editor, Menu, Text, Rich, Tool }

export { format }

export const createGrid = (input: Input) => {
        const _executor = createExecutor(input)
        const dispatch = (event: Event) => _executor.run(COMPILER.compile(event, _executor.snap())) > 0
        const Grid = (props: { className?: string; paper?: string; children?: ReactNode }) => createElement(View, { ...props, snap: useSyncExternalStore(_executor.subscribe, _executor.snap), dispatch })
        _executor.subscribe(() => void dispatch({ type: 'boot' }))
        dispatch({ type: 'boot' })
        return {
                types: COMPILER.types,
                compile: COMPILER.compile,
                dispatch,
                Grid,
                explain: COMPILER.explain,
                execute: _executor.run,
                snap: _executor.snap,
                subscribe: _executor.subscribe,
                idle: _executor.idle,
                sent: _executor.sent,
                debug: _executor.debug,
                trace: _executor.trace,
        }
}

export { useGrid } from '@ai-ax/client-db-executor'

export { SQUARE } from '@ai-ax/client-db-share'

export type { Field, Spot } from '@ai-ax/client-db-executor'

export type { Col, Event, Input, Line, Look, Mark, Menu as MenuState, Snap, Span, State } from '@ai-ax/client-db-share'
