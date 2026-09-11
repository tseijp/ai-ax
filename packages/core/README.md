# ai-ax

AI Agent Experience (AI/AX) library for Hono + Cloudflare.

ai-ax builds the human experience (UI/UX) and the AI agent experience (AI/AX) of a web app as one surface. An operation is declared exactly once, and that one declaration is a click handler for the person watching the screen and an MCP tool for the LLM at the same time, backed by one realtime state that both of them read and write.

Three ideas carry the library — **one action**, **one tree**, **one road** — and each of them is a mechanism you can point at, not a slogan: one action is a single tool registry that serves the UI, the MCP server and the cross-side transport; one tree is a single yjs map that is rendered as the screen, dumped as the agent's observation and encoded as the persistence snapshot; one road is a single `ai` object that every runtime adapter receives.

## Why

The AI agent has become one more user of the web site. The web, however, was built on the assumption that a human is the one operating it, so when an agent path is bolted onto an app as a second route beside the browser, everything doubles: two operation surfaces, two auth stacks, two sets of bugs, roughly twice the code to manage. The two copies inevitably drift apart, and the drift is usually discovered weeks later in a log.

ai-ax removes the second copy instead of maintaining it. The person and the agent read the same state and call the same operations, so the declaration of an operation _is_ its MCP tool, and the implementation lives in exactly one place. Every operation is synchronized in realtime through partyserver, whether it arrived from a browser click or from an MCP request, so the agent's moves appear on the human's screen as they happen.

Authentication is the one place where the two users genuinely differ, because an MCP request from the Claude API cannot carry the browser's session. ai-ax closes that gap with a signed token: when the user sends a prompt, the Hono side mints a token and hands it to the Claude API, the token comes back on every MCP request, and the MCP server verifies the signature before executing anything.

## What

The assumed stack is Hono on Cloudflare Workers. Realtime sync is partyserver — the successor of partykit, which was deprecated after becoming a Cloudflare product — running yjs docs on Durable Objects deployed straight to Cloudflare. Authentication is Auth.js, and the LLM is the Claude API with its MCP connector. Hono itself is confined to the `ai-ax/hono` entry, so every other entry stays framework free.

The whole library is one loop: the browser and the agent join the same room, and every operation — clicked or tool-called — lands on the same doc and syncs back to both.

```mermaid
sequenceDiagram
    autonumber
    participant Browser
    participant Worker as Worker (hono(ai))
    participant DO as Durable Object (Server / yjs)
    participant Claude as Claude API

    Browser->>Worker: websocket /parties/v1/my-room (session cookie)
    Worker->>Worker: own({ env, sub, path })
    alt room denied
        Worker-->>Browser: 401 / 403
    else room granted
        Worker->>DO: forward with x-user-sub / x-user-path, alias rewritten to the granted room
        DO->>DO: onLoad = config.load(snapshot)
        DO-->>Browser: yjs sync (tree = screen)
    end

    Browser->>Worker: POST /api/llm { prompt } (session cookie)
    Worker->>Worker: own() again, then mint grant jwt { sub, path }
    Worker->>Claude: messages + mcp_servers { url: /api/mcp, authorization_token: grant }
    loop every tool call
        Claude->>Worker: POST /api/mcp (Bearer grant)
        Worker->>Worker: verify signature, own() decides the room
        Worker->>DO: act { name, input } with user headers
        DO->>DO: run the same action the UI calls (client-side acts round-trip over the doc)
        DO-->>Browser: yjs sync (the agent's move appears on screen)
        DO-->>Claude: tool result
    end
    Claude-->>Worker: streamed reply
    Worker-->>Browser: text stream ([tool] lines, [usage] line)
    DO->>DO: onSave = config.save(snapshot) on debounce / alarm / disconnect
```

### One action

`x(params, config)` builds the `ai` object. The first argument declares typed state keys with their initial values (write `x<Keys>()` when a key should start undefined), and the second argument is the service config.

<!-- prettier-ignore -->
```ts
// actions.ts
import { x } from 'ai-ax'
import { z } from 'zod'

export default x(
        { count: 0 },
        { name: 'counter', tree: 'count is the current value. Observe before acting', own: ({ sub }) => sub },
)
        .describe('A counting app.', (a) =>
                a
                        .action('increment', 'Add 1 to the current value', () => ++ai.count)
                        .action('overwrite', 'Overwrite the current value', { count: z.number() }, ({ count }) => (ai.count = count)),
        )
        .client('notify', 'Show an alert in the browser', { text: z.string() }, ({ text }) => alert(text))
        .server('heavy', 'Run heavy work on the server', { src: z.string() }, () => import('./heavy'))
```

Each definition takes the tool name first, and after that the description, the zod schema and the implementation in any order — each part is recognized by its type, so an inline handler reads hono-like as `(name, schema, fn)` while a dynamic import reads `(name, () => import('./x'), description, schema)` with the schema at the end where the whole list scans best. The implementation is either an inline function or a dynamic import whose default export receives `(input, ai)`, so heavy or browser-incompatible code stays out of the other side's bundle. `.action` runs on whichever side called it, `.client` only in the browser, `.server` only in the Durable Object; when the other side calls it, the request travels over the shared doc and the result travels back, so a tool call from the LLM can open a dialog in the connected browser and return what the user did. `.describe(text, fn)` blocks nest, and their texts concatenate hierarchically into the MCP tool description. `get_tree` is built in — every service exposes the same observation tool, and `config.tree` replaces its description.

The declared names and schemas flow into the type of `ai`: `ai.overwrite({ count: 3 })` typechecks, `ai.overwrite(true)` and `ai.missing()` do not.

### One tree

All shared state lives in a single yjs map. State declared in the first argument is read and written through plain properties — `ai.count = 3` above syncs to every connected browser and to the agent's next `get_tree` — and `ai.data()` exposes the underlying `Y.Map` for apps that key their state by screen paths. `ai.rows(prefix)`, `ai.scan(prefix)` and `ai.wipe(prefix)` query and clear repeated entries, `ai.tx(fn, origin?)` groups writes into one transaction, and `ai.history(options?)` is the undo manager over the same map.

The tree is also the persistence unit. `config.load` restores a snapshot when the doc first wakes, `config.save` persists one on the update debounce, on a durable alarm and on every disconnect — which is what survives Durable Object hibernation — and `snapshot(doc, keys?)` encodes the whole doc or only the named maps. A `lobby` room skips persistence entirely, so an anonymous top page stays playable without touching storage. State that should stay out of the shared tree and out of snapshots deliberately steps off the road: the `ai-ax/react` entry ships a small atom store (`atom`, `setAtom`, `useAtomValue`) for browser-local values like an IME buffer or an open popup.

```ts
x(
        {},
        {
                name: 'notes',
                lobby: 'notes',
                own: async ({ env, sub, path }) => (await env.my_bucket.head(`${sub}/${path}`))?.customMetadata?.site ?? '',
                load: async ({ env, sub, path }) => (await env.my_bucket.get(`${sub}/${path}`))?.arrayBuffer(),
                save: ({ env, sub, path, room }, buf) => env.my_bucket.put(`${sub}/${path}`, buf, { customMetadata: { site: room } }),
        },
)
```

### One road

The app touches the library through the one `ai` object, and each runtime has exactly one adapter that receives it.

<!-- prettier-ignore -->
```ts
// index.ts (worker + Durable Object)
import { Hono } from 'hono'
import { hono } from 'ai-ax/hono'
import { PROMPT } from './prompt'
import ai from './actions'

export default new Hono().use('*', hono(ai, { system: PROMPT }))
export { Server as PartyServer } from 'ai-ax/server'
```

```tsx
// client.tsx (browser)
import { useClient } from 'ai-ax/react'
import ai from './actions'

const App = () => {
        const { count } = useClient(ai)
        return <button onClick={() => ai.increment()}>{count}</button>
}
```

`hono(ai, extra?)` routes `/parties/*` to websocket sync, the MCP endpoint, the LLM relay and the Auth.js session, and lets everything else fall through to the app's own routes; `extra` merges server-only config such as the system prompt or an Auth.js `adapter`, so they never enter the browser bundle. `Server` is the Durable Object: it records the owning user across hibernation, serializes action execution, and drives the `load` / `save` hooks. `useClient(ai)` connects once and re-renders on every tree change (`Client` is the component form, `client(ai)` the non-React form), and `hydrate(ai, entries)` fills a local doc from a published JSON snapshot without waking a Durable Object at all.

Runtime-only values — Cloudflare bindings, the authorized user, the room — travel the same road instead of module globals: the server injects them with `ai.use({ ... })`, and every implementation receives `ai` as its second argument. `.abstract(name)` declares a function that actions may call before anyone has implemented it, and `.override(name, (input, next, ai) => ...)` supplies or wraps implementations onion-style, where `next(input)` runs whatever was underneath. Overrides intercept tools too, which is how a browser rewrites the variables the Claude API sends before an action runs.

`createStream()` from `ai-ax/client` is the browser side of the relay's wire format: `POST` to the relay streams plain text in which a `[tool]` line marks each MCP call and a trailing `[usage]` line closes the turn, and `parse` / `send` / prior-`messages` replay are the pieces an app needs to render and continue conversations without touching the format itself.

### One resolver

Authorization concentrates into the single `own` function: given `{ env, sub, path }` it answers which room this user may enter, and an empty string denies. Only two kinds of credentials exist, both jwt signed with `AUTH_SECRET` — a plain user id never crosses the network.

| path                    | credential                   | issued by                                    | verified by                                 |
| ----------------------- | ---------------------------- | -------------------------------------------- | ------------------------------------------- |
| Browser → Worker        | session cookie (Auth.js jwt) | `/api/auth` (Google OAuth by default)        | the Auth.js session                         |
| Claude → Worker MCP     | grant jwt `{ sub, path }`    | the LLM relay, minted per prompt             | signature check before every tool execution |
| Worker → Durable Object | room name + user headers     | the worker overwrites with authorized values | the DO is reachable only through the worker |

Browsers always connect to the alias room `my-room`, and the worker rewrites it to the room `own` returned, so no client ever picks a real room name. The grant jwt is minted when the user sends a prompt and is carried by the Claude API back on every MCP request; the LLM cannot choose the token's contents, and rewriting it breaks the signature, so at any moment the agent is sealed inside the one room that was just authorized, for at most `maxAge` seconds.

## How

| entry          | main exports                                             | where it runs           |
| -------------- | -------------------------------------------------------- | ----------------------- |
| `ai-ax`        | `x`                                                      | everywhere (isomorphic) |
| `ai-ax/hono`   | `hono`                                                   | worker                  |
| `ai-ax/server` | `Server`, `snapshot`                                     | Durable Object          |
| `ai-ax/client` | `client`, `hydrate`, `createStream`, `ALIAS`             | browser                 |
| `ai-ax/react`  | `useClient`, `Client`, `atom`, `setAtom`, `useAtomValue` | browser (React)         |
| `ai-ax/const`  | protocol constants (paths, header names)                 | both                    |

The worker expects a Durable Object binding named `v1` pointing at the exported `Server` class, and the environment needs `AUTH_SECRET`, the OAuth client credentials and `ANTHROPIC_API_KEY`. Config keys of `x(params, config)` and `hono(ai, extra)`:

| key       | type                       | default                                   | meaning                                               |
| --------- | -------------------------- | ----------------------------------------- | ----------------------------------------------------- |
| name      | `string`                   | `'x'`                                     | service id, becomes the MCP server name               |
| tree      | `string`                   | generic text                              | description of the built-in `get_tree` tool           |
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
| host      | `string`                   | request host                              | public host the Claude API reaches the MCP through    |
| endpoint  | `string`                   | `'/api/mcp'`                              | MCP endpoint path                                     |
| relay     | `string`                   | `'/api/llm'`                              | LLM relay path                                        |
| version   | `string`                   | `'1.0.0'`                                 | MCP server version string                             |
| salt      | `string`                   | `'authjs.mcp-token'`                      | grant jwt salt, separates services                    |
| maxAge    | `number`                   | `43200` (12h)                             | grant jwt lifetime in seconds                         |
| cookie    | `{ apex, services }`       | none                                      | services sharing a session cookie across subdomains   |
| providers | `any[]`                    | Google                                    | Auth.js providers                                     |

The `x-user-sub` / `x-user-path` header names and the anthropic-version are internal protocol constants and intentionally not configurable, because both ends of each protocol must change together.
