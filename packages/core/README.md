# ai-ax

AI Agent Experience (AI/AX) library for Hono + Cloudflare.

ai-ax lets you build the human experience (UI/UX) and the AI agent experience (AI/AX) of a web app as one surface. Every operation is declared exactly once on a single `ai` object, and that single declaration becomes a click handler for humans and an MCP tool for LLMs at the same time, backed by one realtime state that both sides read and write.

Three ideas carry the whole library: **one action**, **one tree**, **one road**.

## Why

The web has been built on the assumption that a human is the one operating it. When an LLM path is bolted onto such an app afterwards, everything doubles: two operation surfaces, two auth stacks, two sets of bugs. The two copies inevitably drift apart, and the drift is usually discovered weeks later in a log.

ai-ax removes the second copy instead of maintaining it. The AI agent is treated as one more user of the app: it reads the same state and calls the same operations as the person watching the screen. When a developer debugs a button by clicking it in the UI, that debugged code is literally what the agent runs through MCP. There is no second implementation left to drift.

**One action** — the smallest unit of operation is declared once and reached from both the UI and MCP. **One tree** — all state lives in a single yjs tree, which humans see as the rendered screen and the LLM observes as a tree dump. **One road** — the app touches the library through exactly one object: the `ai` returned by `aiax()`. Tools, state, context and configuration all travel on it.

## What

The assumed stack is Hono + Cloudflare Workers. Realtime sync is partyserver (Durable Objects) with yjs, authentication is Auth.js, and the LLM is the Claude API with its MCP connector. Hono is confined to the `ai-ax/hono` entry, so every other entry stays framework free.

### One action

`aiax(params, config)` builds the `ai` object. The first argument declares typed state keys with their initial values (write `aiax<Keys>()` when a key has no initial value), and the second argument is the service config.

<!-- prettier-ignore -->
```ts
// actions.ts
import { aiax } from 'ai-ax'
import { z } from 'zod'

const game = (a) => a
        .action('place_mark', 'Place the current mark on an empty cell', { cell: z.number().min(0).max(8) }, ({ cell }, ai) => ai.data().set(`board/${cell}`, ai.turn))
        .action('reset_board', 'Reset the board and start a new game', () => import('./reset'))

export default aiax(
        { turn: 'o', status: '' },
        { name: 'demo', own: ({ sub }) => sub },
)
        .describe('Tic-tac-toe. o is the human, x is the AI.', game)
        .client('send_chat', 'Send a prompt to Claude over MCP', { prompt: z.string() }, () => import('./chat'))
```

`.action` runs on both sides, `.client` only in the browser, `.server` only in the Durable Object; calls from the other side are forwarded over the shared doc (act-req / act-res). Each definition takes `(name, description?, schema?, implementation)` where the implementation is an inline function or a dynamic import whose default export receives `(input, ai)` — split a function into its own file through a dynamic import, and call it from elsewhere as `ai.xxx`, never as a raw import. Descriptions nest through `.describe(text, fn)` blocks and concatenate hierarchically into the MCP tool description. Tool names, input schemas and results flow into the type of `ai`, so `ai.place_mark({ cell: 4 })` typechecks and `ai.place_mark(true)` does not.

State declared in the first argument lives on the yjs tree and is read and written through plain properties — `ai.turn = 'x'` syncs to every browser and to the agent's next observation. Write `aiax<Keys>()` to declare keys that start without an initial value. For path-keyed apps `ai.data()` exposes the underlying `Y.Map`, and `rows / scan / wipe / tx / history` carry prefix queries, transactions and the UndoManager on the same road. `get_tree` is a built-in tool that dumps the whole tree; only its description is replaced through `config.tree`.

### Context, abstract and override

Values that exist only at runtime — Cloudflare bindings, the authorized user, the room — reach action implementations through the same `ai` object instead of module-level globals. The server injects them with `ai.use({ ... })`, and every implementation receives `ai` as its second argument.

```ts
// server.ts
import { Server } from 'ai-ax/server'
import ai from './actions'

export class PartyServer extends Server {
        r2 = createR2(this.env.my_r2_driver)
        hook = (run: () => Promise<any>) => (ai.use({ r2: this.r2, sub: this.name }), run())
}
```

`.abstract(name)` declares a function that actions may call before anyone can implement it, and `.override(name, (input, next, ai) => ...)` supplies or wraps the implementation onion-style — `next(input)` runs whatever was underneath, and an abstract with no override rejects. Overrides also intercept tools themselves, which is how a browser rewrites the variables the Claude API sends before an action runs.

### Worker and Durable Object

```ts
// index.ts
import { Hono } from 'hono'
import { hono } from 'ai-ax/hono'
import ai from './actions'

export default new Hono().use('*', hono(ai))
export { Server as PartyServer } from 'ai-ax/server'
```

`hono(ai, extra?)` routes `/parties/*` to websocket sync, `/api/mcp` to the MCP server, `POST /api/llm` to the Claude relay, and handles Auth.js sessions; everything else falls through to the app's own routes. `extra` merges server-only config — the system prompt or an Auth.js `adapter` — so they never enter the browser bundle. `endpoint` and `relay` in the config move the MCP and relay paths when they would collide with app routes.

`Server` is the Durable Object. It records the owning user across hibernation, serializes action execution per grant, and persists the doc through the config's `load` / `save` hooks: `load` restores a snapshot when the doc first wakes, `save` runs on the update debounce, on a durable alarm and on every disconnect. `snapshot(doc, keys?)` encodes the whole doc or only the named maps. A `lobby` room skips persistence entirely, which keeps an anonymous top page playable without R2.

```ts
aiax(
        {},
        {
                name: 'keeper',
                lobby: 'keeper',
                own: async ({ env, sub, path }) => (await env.my_r2_driver.head(`${sub}/${path}`))?.customMetadata?.site ?? '',
                load: async ({ env, sub, path }) => (await env.my_r2_driver.get(`${sub}/${path}`))?.arrayBuffer(),
                save: ({ env, sub, path, room }, buf) => env.my_r2_driver.put(`${sub}/${path}`, buf, { customMetadata: { kind: 'keeper', site: room } }),
        },
)
```

### One resolver

Authorization concentrates into the single `own` function above: given `{ env, sub, path }` it answers which room this user may enter, and an empty string denies. Only two kinds of credentials exist, both jwt signed with `AUTH_SECRET` — the Auth.js session cookie on the browser path, and a per-turn grant jwt `{ sub, path }` that the llm relay mints and the Claude API carries to `/api/mcp`. The LLM cannot choose the token's contents, and rewriting it breaks the signature, so at any moment the agent is sealed inside the one room that was just authorized. The Durable Object is reachable only through the worker, which overwrites the room and user headers with authorized values.

### Browser and React

```tsx
import { useClient } from 'ai-ax/react'
import ai from './actions'

const App = () => {
        const { turn, status } = useClient(ai)
        return <button onClick={() => ai.place_mark({ cell: 0 })}>{turn}</button>
}
```

`useClient(ai, route?)` connects once, subscribes to the tree, and re-renders the component on every change; `Client` is the component form for pulling state without a hook. `client(ai, route?)` from `ai-ax/client` does the same connection outside React, `hydrate(ai, entries, wake?)` fills a local doc from a published JSON snapshot without ever waking a Durable Object, and `createStream()` is the browser side of the relay's text protocol (`[tool]` lines mark tool calls, a `[usage]` line closes the turn). The entry also ships the small atom store (`atom`, `setAtom`, `useAtomValue`) for browser-local state that should stay out of the shared tree and out of snapshots.

## How

| entry          | main exports                                             | where it runs           |
| -------------- | -------------------------------------------------------- | ----------------------- |
| `ai-ax`        | `aiax`                                                   | everywhere (isomorphic) |
| `ai-ax/hono`   | `hono`                                                   | worker                  |
| `ai-ax/server` | `Server`, `snapshot`                                     | Durable Object          |
| `ai-ax/client` | `client`, `hydrate`, `createStream`, `ALIAS`             | browser                 |
| `ai-ax/react`  | `useClient`, `Client`, `atom`, `setAtom`, `useAtomValue` | browser (React)         |
| `ai-ax/const`  | protocol constants (paths, header names)                 | both                    |

Config keys of `aiax(params, config)` and `hono(ai, extra)`:

| key       | type                       | default                                   | meaning                                               |
| --------- | -------------------------- | ----------------------------------------- | ----------------------------------------------------- |
| name      | `string`                   | `'aiax'`                                  | service id, becomes the MCP server name               |
| tree      | `string`                   | generic text                              | description of the built-in get_tree tool             |
| own       | `(at: Peer) => string`     | deny all                                  | authorization resolver, `''` denies                   |
| adapter   | `(env) => Adapter`         | none                                      | Auth.js adapter factory, jwt-only when omitted        |
| lobby     | `string`                   | none                                      | one anonymous room without persistence                |
| load      | `(at: Saved) => buf`       | none                                      | snapshot restore on first doc load                    |
| save      | `(at: Saved, buf) => void` | none                                      | snapshot persist on debounce / alarm / disconnect     |
| keys      | `string[]`                 | whole doc                                 | map names included in the snapshot                    |
| alias     | `string`                   | `'my-room'`                               | connection name meaning "my room", rewritten by `own` |
| system    | `string`                   | `''`                                      | system prompt for the LLM                             |
| model     | `string`                   | `'claude-sonnet-5'`                       | Claude API model id                                   |
| claude    | `string`                   | `'https://api.anthropic.com/v1/messages'` | Claude API URL, replaceable with an AI Gateway        |
| maxTokens | `number`                   | `32000`                                   | max_tokens per response                               |
| maxTurns  | `number`                   | `10`                                      | upper bound of pause_turn continuations               |
| binding   | `string`                   | `'v1'`                                    | Durable Object binding name                           |
| endpoint  | `string`                   | `'/api/mcp'`                              | MCP endpoint path                                     |
| relay     | `string`                   | `'/api/llm'`                              | LLM relay path                                        |
| version   | `string`                   | `'1.0.0'`                                 | MCP server version string                             |
| salt      | `string`                   | `'authjs.mcp-token'`                      | grant jwt salt, separates services                    |
| maxAge    | `number`                   | `43200` (12h)                             | grant jwt lifetime in seconds                         |
| cookie    | `{ apex, services }`       | none                                      | services sharing a session cookie across subdomains   |
| providers | `any[]`                    | Google                                    | Auth.js providers                                     |

The `x-user-sub` / `x-user-path` header names and the anthropic-version are internal protocol constants and intentionally not configurable, because both ends of each protocol must change together.
