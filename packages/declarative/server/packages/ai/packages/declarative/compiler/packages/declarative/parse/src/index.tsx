import { MAX_TOKENS, MAX_TURNS, MODEL, TIMEOUT } from '@ai-ax/server-ai-share'
import { isNames, isPath, isScript, isText, isTurns, isUrl } from '@ai-ax/server-ai-compiler-parse-procedural-check'
import type { Op } from '@ai-ax/server-ai-share'

const _SHAPES: Record<string, Record<string, [test: (value: any) => boolean, fallback?: any]>> = {
        chat: {
                prompt: [isText],
                url: [isUrl],
                name: [isText, 'aiax'],
                path: [isPath, ''],
                system: [(value) => typeof value === 'string', ''],
                model: [isText, MODEL],
                messages: [isTurns, []],
                maxTokens: [Number.isInteger, MAX_TOKENS],
                maxTurns: [Number.isInteger, MAX_TURNS],
        },
        exec: {
                path: [isScript],
                service: [isText],
                allow: [isNames, []],
                timeout: [Number.isInteger, TIMEOUT],
        },
}

export const parse = (op: Op): Op => {
        const shape = _SHAPES[op.type]
        if (!shape) throw new Error(`unknown op: ${op.type}`)
        const filled = Object.keys(shape).map((key) => [key, op[key] === undefined || op[key] === '' ? (shape[key][1] ?? op[key]) : op[key]])
        const bad = filled.find(([key, value]) => !shape[key][0](value))
        if (bad) throw new Error(`invalid ${op.type}.${bad[0]}`)
        return { type: op.type, ...Object.fromEntries(filled) }
}
