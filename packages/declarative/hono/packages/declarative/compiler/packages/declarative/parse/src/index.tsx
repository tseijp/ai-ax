import { AUTH_PATH, PARTY_PATH } from '@ai-ax/hono-share'
import { hookOf, isPage } from '@ai-ax/hono-compiler-parse-path'
import type { Facts } from '@ai-ax/hono-share'
import type { Op } from '@ai-ax/hono-compiler-share'

const _KINDS: [kind: string, test: (facts: Facts) => boolean][] = [
        ['auth', (facts) => facts.path.startsWith(AUTH_PATH)],
        ['mcp', (facts) => facts.path === facts.endpoint],
        ['hook.open', (facts) => hookOf(facts) >= 0 && facts.hooks[hookOf(facts)][1]],
        ['hook', (facts) => hookOf(facts) >= 0],
        ['party', (facts) => facts.isUpgrade && facts.path.startsWith(PARTY_PATH)],
        ['next', () => true],
]

export const parse = (facts: Facts): Op => ({ type: _KINDS.find(([, test]) => test(facts))![0], hook: hookOf(facts), isPage: isPage(facts) })

export const types = _KINDS.map(([kind]) => kind)
