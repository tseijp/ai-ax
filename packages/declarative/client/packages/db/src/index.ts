import { createElement, useSyncExternalStore } from 'react'
import { explain } from '@ai-ax/share'
import { compile, types } from '@ai-ax/client-db-compiler'
import { View, createExecuter } from '@ai-ax/client-db-executer'
import { OPS } from '@ai-ax/client-db-share'
import type { Event, Input } from '@ai-ax/client-db-share'

export const createGrid = (input: Input) => {
        const _executer = createExecuter(input)
        const dispatch = (event: Event) => _executer.run(compile(event, _executer.snap())) > 0
        const Grid = (look: Record<string, string>) => createElement(View, { ...look, snap: useSyncExternalStore(_executer.subscribe, _executer.snap), dispatch })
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

export { BATCH, GUTTER, OPS, PAPER, ROWS, SQUARE, WIDE } from '@ai-ax/client-db-share'

export type { Event, Input, Snap, State } from '@ai-ax/client-db-share'
