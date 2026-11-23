import { ins } from '@ai-ax/share'
import { OP } from '@ai-ax/client-db-share'
import type { Code } from '@ai-ax/share'
import type { Event, State } from '@ai-ax/client-db-share'

export const IDLE = { sel: null, edit: null }

export const state = (patch: Partial<State>): Code => ins(OP.state, patch)

export const send = (op: Event, key: string | null = null): Code => ins(OP.send, [op, key])
