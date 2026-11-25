import { SLOT, control, ins } from '@ai-ax/share'
import { OP } from '@ai-ax/server-ui-drive-share'
import type { Code } from '@ai-ax/share'

export const V = SLOT

export const op = (name: string, ...args: any[]): Code => ins(OP[name], args)

export const say = (value: any): Code => ins(OP.say, value)

export const fail = (...parts: any[]): Code => ins(OP.fail, parts)

export const { unless, when, jump } = control(OP)
