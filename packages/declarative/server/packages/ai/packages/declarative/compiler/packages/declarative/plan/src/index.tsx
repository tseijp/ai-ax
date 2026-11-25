import { SLOT, acc, assemble, control, ins, into, label, reg } from '@ai-ax/share'
import { OP } from '@ai-ax/server-ai-share'
import { bodyOf } from '@ai-ax/server-ai-compiler-plan-body'
import type { Code, Item } from '@ai-ax/share'

const { unless, when, jump } = control(OP)

const _chat = (isPlain: boolean): Item[] => [ins(OP.mint, [SLOT.path]), when([acc('isDenied'), '=', false], 'denied'), ins(OP.post, [bodyOf(isPlain), SLOT.maxTurns]), jump('end'), label('denied'), ins(OP.fail, ['forbidden']), label('end')]

const _PLANS: Record<string, Item[]> = {
        chat: _chat(false),
        'chat.plain': _chat(true),
        exec: [
                into(ins(OP.load, [SLOT.path]), 1),
                unless('missing'),
                ins(OP.bound, [reg('1'), SLOT.service]),
                unless('unbound'),
                ins(OP.spawn, [{ path: SLOT.path, allow: SLOT.allow }, reg('1'), SLOT.timeout]),
                jump('end'),
                label('missing'),
                ins(OP.fail, ['not found: ', SLOT.path]),
                label('unbound'),
                ins(OP.fail, ['not bound to ', SLOT.service, ': ', SLOT.path]),
                label('end'),
        ],
}

export const plans: Record<string, Code[]> = Object.fromEntries(Object.keys(_PLANS).map((type) => [type, assemble(_PLANS[type])]))
