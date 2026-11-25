import type { Code } from '@ai-ax/share'
import type { Chat } from '@ai-ax/client-ui-chat-share'

export interface Step {
        next: Partial<Chat>
        codes: Code[]
}

export const NONE: Step = { next: {}, codes: [] }

export const step = (next: Partial<Chat>, ...codes: Code[]): Step => ({ next, codes })

export const merge = (left: Step, right: Step): Step => ({ next: { ...left.next, ...right.next }, codes: [...left.codes, ...right.codes] })

const _clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), Math.max(low, high))

export const clampOf = ([x, y]: number[], [left, top, width, height]: number[], [wide, tall]: number[]) => [_clamp(x, -left, wide - width - left), _clamp(y, -top, tall - height - top)]
