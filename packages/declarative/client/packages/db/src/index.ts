import { createElement, useSyncExternalStore } from 'react'
import { explain } from '@ai-ax/share'
import { compile, types } from '@ai-ax/client-db-compiler'
import { Cells, Editor, Heads, Letters, Menu, Numbers, Select, Text, View, createExecuter } from '@ai-ax/client-db-executer'
import { OPS } from '@ai-ax/client-db-share'
import type { ReactNode } from 'react'
import type { Event, Input } from '@ai-ax/client-db-share'

export const Sheet = { Letters, Numbers, Heads, Cells, Select, Editor, Menu, Text }

export const createGrid = (input: Input) => {
        const _executer = createExecuter(input)
        const dispatch = (event: Event) => _executer.run(compile(event, _executer.snap())) > 0
        const Grid = (props: { className?: string; paper?: string; children?: ReactNode }) => createElement(View, { ...props, snap: useSyncExternalStore(_executer.subscribe, _executer.snap), dispatch })
        _executer.subscribe(() => void dispatch({ type: 'boot' }))
        dispatch({ type: 'boot' })
        return {
                types,
                compile,
                dispatch,
                Grid,
                explain: (bytes: Uint8Array) => explain(bytes, OPS),
                execute: _executer.run,
                snap: _executer.snap,
                subscribe: _executer.subscribe,
                idle: _executer.idle,
                sent: _executer.sent,
                debug: _executer.debug,
                trace: _executer.trace,
        }
}

export { useGrid } from '@ai-ax/client-db-executer'

export { BATCH, BUFFER, FIT, GUTTER, HIDDEN, OPS, PAPER, ROWS, SPARE, SQUARE, WIDE } from '@ai-ax/client-db-share'

export type { Field, Spot } from '@ai-ax/client-db-executer'

export type { Col, Event, Input, Look, Menu as MenuState, Snap, State } from '@ai-ax/client-db-share'
