import { ins } from '@ai-ax/share'
import { OP } from '@ai-ax/server-ui-share'
import { page } from '@ai-ax/server-ui-compiler-plan-page'
import { section } from '@ai-ax/server-ui-compiler-plan-section'
import { item } from '@ai-ax/server-ui-compiler-plan-item'
import type { Code, Tree } from '@ai-ax/share'
import type { Op } from '@ai-ax/server-ui-share'

const _PLANS: Record<string, (op: Op, tree: Tree) => Code[]> = {
        ...page,
        ...section,
        ...item,
        undo: () => [ins(OP.undo)],
        redo: () => [ins(OP.redo)],
}

export const plan = (op: Op, tree: Tree): Code[] => _PLANS[op.type](op, tree)
