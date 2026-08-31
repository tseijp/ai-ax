# ai-ax

AI Agent Experience (AI/AX) library for Hono + Cloudflare.

ai-ax lets you build the human experience (UI/UX) and the AI agent experience (AI/AX) of a web app as one surface. Every operation is declared exactly once, and that single declaration becomes a click handler for humans and an MCP tool for LLMs at the same time, backed by one realtime state that both sides read and write.

Three ideas carry the whole library: **one action**, **one tree**, **one resolver**.

## Why

The web has been built on the assumption that a human is the one operating it. When an LLM path is bolted onto such an app afterwards, everything doubles: two operation surfaces, two auth stacks, two sets of bugs. The two copies inevitably drift apart, and the drift is usually discovered weeks later in a log.

ai-ax removes the second copy instead of maintaining it. The AI agent is treated as one more user of the app: it reads the same state and calls the same operations as the person watching the screen. When a developer debugs a button by clicking it in the UI, that debugged code is literally what the agent runs through MCP. There is no second implementation left to drift.

![one action, one tree](https://r.tsei.jp/ai-ax/concept.svg)

**One action** — the smallest unit of operation is declared once and reached from both the UI and MCP. **One tree** — all state lives in a single yjs tree, which humans see as the rendered screen and the LLM observes as `get_tree`. **One resolver** — authorization is a single function that decides which room a user may enter; every path, human or AI, goes through it.

## What

The assumed stack is Hono + Cloudflare Workers. Realtime sync is partyserver (Durable Objects) with yjs, authentication is Auth.js, and the LLM is the Claude API with its MCP connector. ai-ax ships the server-side plumbing between them — authentication, authorization, realtime sync, the MCP server, and the LLM relay — as Hono middleware.

![stack](https://r.tsei.jp/ai-ax/stack.svg)

The worker needs one composite middleware, and the Durable Object is a re-export.

```ts
import { Hono } from 'hono'
import { createAiax, ownSelf } from 'ai-ax'
import { PROMPT } from './prompt'
import './actions'

const ai = createAiax({ name: 'demo', own: ownSelf(), database: (e) => e.my_d1, system: PROMPT })
const app = new Hono().use('*', ai.all())

export default app
export { AiaxServer } from 'ai-ax/server'
```

`ai.all()` routes `/parties/*` to websocket sync, `/api/mcp` to the MCP server, `POST /api/llm` to the Claude relay, and handles Auth.js sessions; everything else falls through to your own routes. The exported `AiaxServer` class is deployed as a Durable Object under the binding name `v1`.

### One action

```ts
import { action } from 'ai-ax/action'
import { z } from 'zod'

export const placeMark = action<{ cell: number }, string>(() => import('./actions/place-mark'), 'both', {
        name: 'place_mark',
        description: 'Place the current player mark on an empty cell',
        input: { cell: z.number().describe('cell index 0-8') },
})
```

This one declaration yields two things: an async function the UI calls from event handlers, and an MCP tool (name, description, zod input schema) exposed to the LLM. The first argument is either a dynamic import or the implementation function itself, so bundles can stay split or stay simple.

`side` states where the implementation is able to run, and ai-ax forwards calls across the boundary when the other side needs it.

| side     | runs on                          | when called from the other side                            |
| -------- | -------------------------------- | ---------------------------------------------------------- |
| `both`   | browser and Durable Object       | executed locally on whichever side called it               |
| `client` | browser only (needs browser API) | delegated to the connected browser via yjs act-req/act-res |
| `server` | Durable Object only              | forwarded to the Durable Object                            |

Inside an action, `data()` returns the shared `Y.Map` named `tree`. Whatever is written there syncs to every connected browser in realtime and is exactly what the LLM observes, so the agent's moves appear on the human's screen as they happen.

The browser side connects once and everything above starts working.

```ts
import { ALIAS, connect } from 'ai-ax/client'

const link = connect({ room: ALIAS })
link.synced(() => boot())
```

Clients always connect to the alias room `my-room`. The server rewrites it to the authorized room, so no client ever picks a real room name.

### One resolver

Only two kinds of credentials exist, and both are jwt signed with `AUTH_SECRET`; a plain user id never crosses the network.

| path                       | credential                   | issued by                                  | verified by                             |
| -------------------------- | ---------------------------- | ------------------------------------------ | --------------------------------------- |
| Browser → Worker           | session cookie (Auth.js jwt) | `/api/auth` (Google OAuth)                 | `userSub()`                             |
| Claude → Worker `/api/mcp` | grant jwt `{ sub, path }`    | llm middleware, minted after authorization | `readGrant()`                           |
| Worker → Durable Object    | room name + `x-user-sub`     | worker overwrites with authorized values   | DO is reachable only via worker binding |

Authorization concentrates into a single function.

```ts
type Own = (env: any, sub: string, path: string) => Promise<string> | string
```

It answers one question — which room does this user get for this path — and an empty string denies. `ownSelf()` returns the user's own id (personal apps: everyone gets exactly one private room). `ownSite(bucket)` reads the file's metadata from R2 (editor apps: owning the file opens its room). A resolver that joins a D1 membership table fits the same type.

The grant jwt is minted per turn by the llm middleware and carried by the Claude API to `/api/mcp` on every MCP request. The LLM cannot choose the token's contents, and rewriting it breaks the signature, so at any moment the agent is sealed inside the one room that was just authorized.

![grant sequence](https://r.tsei.jp/ai-ax/grant.svg)

### LLM relay

`POST /api/llm` with `{ path, prompt, model?, messages? }` authorizes the caller, mints a grant, calls the Claude API with the MCP server attached, and relays the response as a text stream. `messages` is prior conversation to prepend before the prompt. The library never stores history — what to persist, where, and in which shape is the application's decision, and whatever is passed here is simply replayed.

The stream is plain text: a `[tool] server name` line marks a tool call and a trailing `[usage] ...` line closes the turn. `createStream()` returns the browser-side counterpart of this wire format.

```ts
import { createStream } from 'ai-ax/client'

const stream = createStream()
const items = await stream.send({ prompt, path, model, messages }, (u) => draw(u.items))
```

`parse` splits raw text into items of `{ text, tools }` with usage hidden, `send` posts and streams with parsed updates, and the symmetric pair `pack` / `unpack` converts a finished reply into a storable `{ reply, tools }` form and back — the pieces an app needs to render, persist, and replay conversations without ever touching the wire format itself.

## How

| entry          | main exports                             | where it runs             |
| -------------- | ---------------------------------------- | ------------------------- |
| `ai-ax`        | `createAiax`, `ownSelf`, `ownSite`       | worker (Hono middleware)  |
| `ai-ax/client` | `connect`, `createStream`, `ALIAS`       | browser                   |
| `ai-ax/action` | `action`, `actions`, `data`, `side`      | shared action definitions |
| `ai-ax/server` | `AiaxServer`                             | Durable Object            |
| `ai-ax/const`  | protocol constants (paths, header names) | both                      |

`createAiax(config)` accepts the following and returns `{ all, auth, party, mcp, llm }` — `all()` is the composite shown above, and the four factories are also usable individually.

| key       | type                  | default                                   | meaning                                                      |
| --------- | --------------------- | ----------------------------------------- | ------------------------------------------------------------ |
| name      | `string`              | required                                  | service id, becomes the MCP server name                      |
| own       | `Own`                 | required                                  | authorization resolver, `''` denies                          |
| database  | `(env) => D1Database` | none                                      | D1 for the Auth.js DrizzleAdapter, jwt-only when omitted     |
| lobby     | `string`              | none                                      | one anonymous demo room, all paths require auth when omitted |
| alias     | `string`              | `'my-room'`                               | connection name meaning "my room", rewritten by `own`        |
| system    | `string`              | `''`                                      | system prompt for the LLM                                    |
| model     | `string`              | `'claude-sonnet-5'`                       | Claude API model id                                          |
| claude    | `string`              | `'https://api.anthropic.com/v1/messages'` | Claude API URL, replaceable with an AI Gateway               |
| maxTokens | `number`              | `32000`                                   | max_tokens per response                                      |
| maxTurns  | `number`              | `10`                                      | upper bound of pause_turn continuations                      |
| binding   | `string`              | `'v1'`                                    | Durable Object binding name                                  |
| endpoint  | `string`              | `'/api/mcp'`                              | MCP endpoint path                                            |
| version   | `string`              | `'1.0.0'`                                 | MCP server version string                                    |
| salt      | `string`              | `'authjs.mcp-token'`                      | grant jwt salt, separates services                           |
| maxAge    | `number`              | `43200` (12h)                             | grant jwt lifetime in seconds                                |
| cookie    | `{ apex, services }`  | none                                      | services sharing a session cookie across subdomains          |
| providers | `any[]`               | Google                                    | Auth.js providers                                            |

The `x-user-sub` / `x-user-path` header names and the anthropic-version are internal protocol constants and intentionally not configurable, because both ends of each protocol must change together.
