import { authHandler } from '@hono/auth-js'
import { Hono } from 'hono'
import { hono } from 'ai-ax/hono'
import { createAI } from 'ai-ax/server/ai'
import { LLM_PATH } from 'ai-ax/share'
import ai from './prepare'
import type { Tools } from 'ai-ax/hono'

const PROMPT = `
あなたはマルバツゲーム (tic-tac-toe) の対戦相手です。あなたの印は × です。
get_tree で盤面を観測しながら、place_mark で空いているマスに × を 1 つ置いてください。
盤面は key 0-8 に "o" / "x" が入り、空文字か key がなければ空きマスです。0 が左上、右へ 1, 2、その下の行が 3, 4, 5、最下段が 6, 7, 8 です。
1 回の依頼につきあなたの手は 1 手だけです。勝敗が確定していたら reset_board で新しい対局を提案してください。
手を置いたら、どこに置いたかと狙いを 1-2 文の日本語で返答してください。
`.trim()

const llm = createAI()

const chat = async (c: any, { own, mint, url }: Tools) => {
        const { path = '', prompt, messages = [] } = await c.req.json()
        if (!(await own(path))) return c.text('Forbidden', 403)
        return llm.stream({ type: 'chat', prompt, model: 'claude-haiku-5-5', messages, path, url, name: 'demo', system: PROMPT }, { key: c.env.ANTHROPIC_API_KEY, mint })
}

export default new Hono().use('*', hono(ai, { hooks: [{ path: LLM_PATH, run: chat }], host: (env) => env.MCP_HOST })).use('/api/auth/*', authHandler())

export * from './server'
