import { actions } from './client/action'
import { auth } from './auth'
import { llm } from './llm'
import { mcp } from './mcp'
import { party } from './party'
import type { AxConfig } from './types'
export const createAiax = (config: AxConfig) => {
        return {
                config,
                auth: () => auth(config),
                party: () => party(config),
                mcp: () => mcp(config, actions),
                llm: () => llm(config),
        }
}
