import Google from '@auth/core/providers/google'
import { decode, encode } from '@auth/core/jwt'
import { DrizzleAdapter } from '@auth/drizzle-adapter'
import { getAuthUser, initAuthConfig } from '@hono/auth-js'
import { drizzle } from 'drizzle-orm/d1'
import { env } from 'hono/adapter'
import type { Config, Grant, Own } from '../types'
const SALT = 'authjs.mcp-token'
const MAX_AGE =
        12 * // hour
        60 * // minutes
        60 // sec
export const auth = (config: Config) => {
        return initAuthConfig((c) => {
                const host = new URL(c.req.url).host
                const shared = !!config.cookie && config.cookie.services.some((id) => host === `${id}.${config.cookie!.apex}`)
                const cookies = { sessionToken: { options: { domain: `.${config.cookie?.apex}` } } }
                const providers = config.providers ?? [Google({ clientId: c.env.GOOGLE_CLIENT_ID, clientSecret: c.env.GOOGLE_CLIENT_SECRET })]
                return {
                        ...(config.database ? { adapter: DrizzleAdapter(drizzle(config.database(c.env))) } : {}),
                        providers,
                        secret: c.env.AUTH_SECRET,
                        session: { strategy: 'jwt' },
                        ...(shared ? { cookies } : {}),
                }
        })
}
export const userSub = async (c: any): Promise<string> => (await getAuthUser(c))?.token?.sub ?? ''
export const signGrant = (c: any, sub: string, path: string, config?: Config): Promise<string> => {
        return encode<Grant>({ token: { sub, path }, secret: env<any>(c).AUTH_SECRET, salt: config?.salt ?? SALT, maxAge: config?.maxAge ?? MAX_AGE })
}
export const readGrant = async (c: any, config?: Config): Promise<Grant | null> => {
        const token = (c.req.header('Authorization') ?? '').replace(/^Bearer\s+/i, '')
        if (!token) return null
        const jwt = await decode<Grant>({ token, secret: env<any>(c).AUTH_SECRET, salt: config?.salt ?? SALT }).catch(() => null)
        return { sub: jwt?.sub ?? '', path: jwt?.path ?? '' }
}
export const ownSite = (bucket: (env: any) => any, meta = 'site'): Own => {
        return async (env, sub, path) => {
                if (!sub || !path) return ''
                const head = await bucket(env).head(`${sub}/${path}`)
                return head?.customMetadata?.[meta] ?? ''
        }
}
export const ownSelf = (): Own => {
        return (_env, sub) => sub
}
