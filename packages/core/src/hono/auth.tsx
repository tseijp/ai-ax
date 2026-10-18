import Google from '@auth/core/providers/google'
import { decode, encode } from '@auth/core/jwt'
import { getAuthUser, initAuthConfig } from '@hono/auth-js'
import { env } from 'hono/adapter'
import type { Config, Grant } from '../types'
const SALT = 'authjs.mcp-token'
const MAX_AGE =
        12 * // hour
        60 * // minutes
        60 // sec
const saltOf = (config?: Config) => config?.salt ?? `${SALT}.${config?.name ?? ''}`
const allow = async (c: any, config: Config | undefined, sub: string): Promise<string> => {
        if (!sub) return ''
        if (config?.adapter) return (await config.adapter(env<any>(c)).getUser?.(sub)) ? sub : ''
        return sub
}
export const auth = (config: Config) => {
        return initAuthConfig((c) => {
                const share = String(config.domain?.(c.env) ?? '')
                const dot = share.indexOf('.')
                const shared = dot >= 0 && new URL(c.req.url).host.endsWith(share)
                const tag = share.slice(0, dot)
                const cookies = { sessionToken: { ...(tag ? { name: `authjs.session-token${tag}` } : {}), options: { domain: share.slice(dot) } } }
                const providers = config.providers ?? [Google({ clientId: c.env.GOOGLE_CLIENT_ID, clientSecret: c.env.GOOGLE_CLIENT_SECRET })]
                return {
                        ...(config.adapter ? { adapter: config.adapter(c.env) } : {}),
                        providers,
                        secret: config.secret?.(c.env) ?? c.env.AUTH_SECRET,
                        session: { strategy: 'jwt' },
                        ...(shared ? { cookies } : {}),
                }
        })
}
export const userSub = async (c: any, config?: Config): Promise<string> => {
        if (c.get('aiaxSub') !== undefined) return c.get('aiaxSub')
        const sub = await allow(c, config, (await getAuthUser(c))?.token?.sub ?? '')
        c.set('aiaxSub', sub)
        return sub
}
export const signGrant = (c: any, sub: string, path: string, config?: Config): Promise<string> => {
        return encode<Grant>({ token: { sub, path }, secret: config?.secret?.(env<any>(c)) ?? env<any>(c).AUTH_SECRET, salt: saltOf(config), maxAge: config?.maxAge ?? MAX_AGE })
}
export const readGrant = async (c: any, config?: Config): Promise<Grant | null> => {
        const token = (c.req.header('Authorization') ?? '').replace(/^Bearer\s+/i, '')
        if (!token) return null
        const jwt = await decode<Grant>({ token, secret: config?.secret?.(env<any>(c)) ?? env<any>(c).AUTH_SECRET, salt: saltOf(config) }).catch(() => null)
        return { sub: await allow(c, config, jwt?.sub ?? ''), path: jwt?.path ?? '' }
}
