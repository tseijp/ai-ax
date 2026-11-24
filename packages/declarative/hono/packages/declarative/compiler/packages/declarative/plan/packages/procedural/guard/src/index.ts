import { ins } from '@ai-ax/share'
import { OP } from '@ai-ax/hono-share'
import type { Code } from '@ai-ax/share'

export const guardOf = ({ isOpen, isPage }: { isOpen: boolean; isPage: boolean }): Code[] => (isOpen ? [] : [ins(OP.guard, null, 0, 0, 0, Number(isPage))])
