import { actions } from './action'
import { auth } from './auth'
import { llm } from './llm'
import { mcp } from './mcp'
import { party } from './party'
import type { Config } from './types'
export * from './action'
export * from './auth'
export * from './claude'
export * from './const'
export * from './llm'
export * from './mcp'
export * from './party'
export * from './types'
export const createAiax = (config: Config) => {
        return {
                config,
                auth: () => auth(config),
                party: () => party(config),
                mcp: () => mcp(config, actions),
                llm: () => llm(config),
        }
}
