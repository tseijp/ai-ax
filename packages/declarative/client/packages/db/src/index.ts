import { createElement, useSyncExternalStore } from 'react'
import { explain } from '@ai-ax/share'
import { compile, types } from '@ai-ax/client-db-compiler'
import { Cells, Editor, Heads, Letters, Menu, Numbers, Select, Text, View, createExecutor } from '@ai-ax/client-db-executor'
import { OPS } from '@ai-ax/client-db-share'
import type { ReactNode } from 'react'
import type { Event, Input } from '@ai-ax/client-db-share'

export const Sheet = { Letters, Numbers, Heads, Cells, Select, Editor, Menu, Text }

export const createGrid = (input: Input) => {
        const _executor = createExecutor(input)
        const dispatch = (event: Event) => _executor.run(compile(event, _executor.snap())) > 0
        const Grid = (props: { className?: string; paper?: string; children?: ReactNode }) => createElement(View, { ...props, snap: useSyncExternalStore(_executor.subscribe, _executor.snap), dispatch })
        _executor.subscribe(() => void dispatch({ type: 'boot' }))
        dispatch({ type: 'boot' })
        return {
                types,
                compile,
                dispatch,
                Grid,
                explain: (bytes: Uint8Array) => explain(bytes, OPS),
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

export { BATCH, BUFFER, FIT, GUTTER, HIDDEN, OPS, PAPER, ROWS, SPARE, SQUARE, WIDE } from '@ai-ax/client-db-share'

export type { Field, Spot } from '@ai-ax/client-db-executor'

export type { Col, Event, Input, Look, Menu as MenuState, Snap, State } from '@ai-ax/client-db-share'
