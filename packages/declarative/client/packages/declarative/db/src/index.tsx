import { createElement, useSyncExternalStore } from 'react'
import { Cells, Edges, Editor, Heads, Letters, Menu, Numbers, Rich, Select, Text, Tool, View, createExecutor, format } from '@ai-ax/client-db-executor'
import { COMPILER } from '@ai-ax/client-db-share'
import type { ReactNode } from 'react'
import type { Event, Input } from '@ai-ax/client-db-share'

export const Sheet = { Letters, Numbers, Heads, Cells, Select, Editor, Edges, Menu, Text, Rich, Tool }

export { format }

const _MOST = 16

export const createGrid = (input: Input) => {
        const _executor = createExecutor(input)
        const dispatch = (event: Event) => _executor.run(COMPILER.compile(event, _executor.snap())) > 0
        let _depth = 0
        _executor.subscribe(() => {
                if (_depth > _MOST) return
                if (_depth++ === 0) queueMicrotask(() => void (_depth = 0))
                dispatch({ type: _executor.snap().edit ? 'settle' : 'boot' })
                _depth--
        })
        dispatch({ type: 'boot' })
        return {
                types: COMPILER.types,
                compile: COMPILER.compile,
                dispatch,
                Grid: (props: { className?: string; paper?: string; children?: ReactNode }) => createElement(View, { ...props, snap: useSyncExternalStore(_executor.subscribe, _executor.snap), dispatch }),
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

export type { Col, Event, Input, Look, Menu as MenuState, Snap, State } from '@ai-ax/client-db-share'
