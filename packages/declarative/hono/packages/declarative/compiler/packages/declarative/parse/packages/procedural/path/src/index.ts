import type { Facts } from '@ai-ax/hono-share'

export const isPage = ({ method, path, isUpgrade }: Facts) => method === 'GET' && !isUpgrade && !path.startsWith('/api/') && !path.startsWith('/parties/')

export const hookOf = ({ path, hooks }: Facts) => hooks.findIndex(([head]) => path === head || path.startsWith(head.endsWith('/') ? head : `${head}/`))
