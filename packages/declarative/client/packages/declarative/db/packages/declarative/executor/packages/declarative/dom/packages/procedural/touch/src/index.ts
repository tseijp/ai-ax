export { pickedOf, select, textOf } from './caret.ts'

export { clipped, copied, givenOf, readText, richOf } from './clip.ts'

export { createDraft } from './draft.ts'

export { createPast } from './past.ts'

export { released } from './press.ts'

export { createRoll } from './roll.ts'

export { createView } from './view.ts'

export { blockCss, cssOf, linesOf } from '@ai-ax/client-db-executor-dom-touch-ink'

export type { Mark } from '@ai-ax/client-db-executor-dom-touch-ink'

export const rectOf = (el: Element): number[] => {
        const rect = el.getBoundingClientRect()
        return [rect.left, rect.top, rect.right, rect.bottom]
}

const _MINUTE = 60000

export const pressed = (e: any) => {
        const isGraph = !!e.getModifierState?.('AltGraph')
        const [meta, alt] = [(e.metaKey || e.ctrlKey) && !isGraph, e.altKey && !isGraph]
        const key: string = meta && /^Digit/.test(e.code ?? '') ? e.code.slice(5) : e.key
        const now = new Date(Date.now() - new Date().getTimezoneOffset() * _MINUTE).toISOString().slice(0, 16)
        return { key, now, meta, alt, shift: e.shiftKey, composing: e.nativeEvent.isComposing || e.keyCode === 229 }
}
