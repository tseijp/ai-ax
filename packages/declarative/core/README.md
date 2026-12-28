# ai-ax

AI Agent Experience (AI/AX) library for Hono + Cloudflare.

ai-ax builds the human experience of a web app and the AI agent experience of the same app as one surface. An operation is written once as a **statement**, both users read and write one **tree**, and every side effect runs on a named **machine**. Those three words are the whole library.

```text
   person (browser)                              agent (Claude API)
        │ click                                        │ MCP tool call
        ▼                                              ▼
  ai.add({ by: 2 })      ─── one statement ───     add { by: 2 }
        │                                              │
        └────────────────►  one tree (yjs)  ◄──────────┘
                     machines run where they live
              server: math, db, drive …   client: toast, chat …
```

## Why

An AI agent has become one more user of a web site. When the agent is added as a second route beside the browser, everything doubles: two operation surfaces, two permission checks, two sets of bugs, and the two copies drift apart.

ai-ax removes the second copy. A statement declared once is a function the UI calls and an MCP tool the agent calls, and both calls run the same compiled program against the same state. What the agent does appears on the person's screen while it happens, and what the person does is what the agent observes next.

The one place where the two users really differ is authentication, because a request from the Claude API cannot carry the browser session. ai-ax closes that gap with a signed grant that is minted when the person sends a prompt and verified on every tool call.

## What

### One statement

`x(state, config)` returns the `ai` object. `.machine(name, side)` names an executor and the side it lives on, and `.prepare(name, description, input, build)` declares a statement. The `build` callback returns instructions; nothing runs at declaration time.

```ts
import * as Y from 'yjs'
import { z } from 'zod'
import { x } from 'ai-ax'

const ai = x({ count: 0 }, { name: 'counter' })
        .machine('math', 'server')
        .machine('toast', 'client')
        .prepare('add', 'Add a number to count and show the result', { by: z.number() }, (q, $) => [
                q.into(q.math({ a: q.get('count'), b: $.by }), 1),
                q.set('count', q.reg('1')),
                q.toast({ text: q.reg('1') }),
                q.say(q.reg('1')),
        ])

const [serverDoc, clientDoc] = [new Y.Doc(), new Y.Doc()]
serverDoc.on('update', (update, origin) => origin !== 'net' && Y.applyUpdate(clientDoc, update, 'net'))
clientDoc.on('update', (update, origin) => origin !== 'net' && Y.applyUpdate(serverDoc, update, 'net'))

const server = ai.node({ doc: serverDoc, side: 'server', id: 'server' })
const client = ai.node({ doc: clientDoc, side: 'client' })
server.attach('math', ({ a, b }) => (a ?? 0) + b)
client.attach('toast', ({ text }) => console.log('toast in the browser:', text))

console.log(JSON.stringify(ai.tools().map(({ name, description }) => ({ name, description }))))
console.log(ai.cost('add'))
console.log(await client.call('add', { by: 2 }))
console.log(await server.call('add', { by: 40 }))
console.log(client.get('count'), server.get('count'))
for (const row of ai.explain('add')) console.log(JSON.stringify(row))
```

This file runs as it is under Node with `ai-ax`, `yjs` and `zod` installed. The two docs stand in for a browser and a Durable Object, and the two `on('update')` lines stand in for the websocket. The output is the following.

```text
[{"name":"add","description":"Add a number to count and show the result"}]
2
toast in the browser: 2
2
toast in the browser: 42
42
42 42
[0,"bind",0,0,126,{"by":null},0]
[1,"go",0,0,0,["server",[1,126]],1]
[2,"hold",0,0,-1,["math"],1]
[3,"get",0,0,125,["count"],0]
[4,"dev",0,0,1,["math",{"a":{"$get":"count"},"b":{"$":"by"}}],1]
[5,"set",0,0,0,["count",{"$reg":"1"}],0]
[6,"go",0,0,0,["client",[1]],2]
[7,"dev",0,0,0,["toast",{"text":{"$reg":"1"}}],2]
[8,"say",0,0,0,{"$reg":"1"},0]
```

The first line is what the agent receives as its tool list. The call from the client and the call from the server run the same nine instructions: the last column is the side (1 = server, 2 = client, 0 = wherever the program currently is), and each `go` moves the program across the shared doc to the side where its next instructions live. `ai.cost('add')` counts those hops. The `bind`, `go`, `hold` and `get` instructions are inserted by the compiler: a server segment holds the machines it uses, so two statements that touch the same machine never interleave.

| instruction | meaning |
| --- | --- |
| `q.<machine>(payload)` | call a machine on its side |
| `q.set(key, value)` `q.del(key)` `q.wipe(prefix)` | write the tree |
| `q.get(key)` | read a tree value as an argument |
| `q.dump(prefixes)` `q.load(json)` | take the tree out as JSON, put JSON entries in |
| `q.into(instruction, n)` `q.reg('n.path')` `q.acc(path)` | keep a result in register `n`, read a register, read the last result |
| `q.when(condition, label)` `q.unless(label)` `q.jump(label)` `q.label(name)` | continue only when the condition holds, skip when the last result is empty, jump, mark |
| `q.call(name, input)` | run another statement |
| `q.say(value)` | the value the statement returns |
| `$.field` | a field of the validated input |

### One tree

All shared state is one yjs map. `ai.count` reads it and `ai.count = 3` writes it; `ai.subscribe(fn)` and `ai.snap()` are the pair React's `useSyncExternalStore` expects, and `connect(ai)` with `useSnap()` from `ai-ax/client/ui` wraps the same pair. The tree is the screen for the person and the observation for the agent: a statement such as `(q) => [q.dump([''])]` is the usual way to let the agent look.

The tree lives in the connected browsers and in the memory of the Durable Object. What has to outlive both is written by a statement named `save`, which the server runs after a quiet period and when the last browser leaves, and read back by a statement named `open`, which the server runs when it starts. Both are ordinary statements declared by the app.

### Machines

A machine is the only place where something happens outside the tree. Server machines are returned by `machines()` of the app's `Server` subclass, so their code never enters the browser bundle; client machines are attached in the browser with `ai.attach(name, handler)`, so a tool call from the agent can open a dialog in the connected browser and return what the person did.

### The loop

```mermaid
sequenceDiagram
    autonumber
    participant Browser
    participant Worker as Worker (hono(ai))
    participant DO as Durable Object (Server / yjs)
    participant Claude as Claude API

    Browser->>Worker: websocket /parties/v1/main (session cookie)
    Worker->>Worker: session → user, own({ sub, path }) → room
    alt no session or no stored user
        Worker-->>Browser: 401 (a page request is redirected to sign in)
    else signed in
        Worker->>DO: forward, alias rewritten to the owned room
        DO->>DO: on start, run the open statement
        DO-->>Browser: yjs sync (tree = screen)
    end

    Browser->>DO: statement over the doc
    DO->>DO: run the server instructions on their machines
    DO-->>Browser: result and tree over the doc

    Browser->>Worker: POST a hook path { prompt } (session cookie)
    Worker->>Worker: hook mints a grant { sub, path }
    Worker->>Claude: messages + MCP server { url, authorization_token: grant }
    loop every tool call
        Claude->>Worker: POST /api/mcp (Bearer grant)
        Worker->>Worker: verify the signature, the user, own() → room
        Worker->>DO: { name, input }
        DO->>DO: run the same statement the UI calls
        DO-->>Browser: yjs sync (the agent's move appears on screen)
        DO-->>Claude: tool result
    end
    Claude-->>Worker: streamed reply
    Worker-->>Browser: stream
    DO->>DO: after a quiet period, run the save statement
```

### Who may enter

Every request resolves to one room through the single `own` function: given `{ env, sub, path }` it answers the room this user owns at that path, and an empty string denies. Browsers always connect to the alias room `main`, and the worker rewrites it, so no client chooses a real room name.

| path | credential | issued by | checked by |
| --- | --- | --- | --- |
| Browser → Worker | session cookie (Auth.js jwt) | `/api/auth` | the session, then the adapter's `getUser` when an adapter is given |
| Claude → Worker | grant jwt `{ sub, path }` | `mint(path)` inside a hook, per prompt | signature, `getUser`, then `own` on every tool call |
| Worker → Durable Object | a header derived from the secret | the worker | the Durable Object; without it only statements on the `allow` list run |

## How

| entry | main exports | where it runs |
| --- | --- | --- |
| `ai-ax` | `x` | everywhere |
| `ai-ax/hono` | `hono`, `userSub`, `configure` | worker |
| `ai-ax/server` | `Server`, `configure` | Durable Object |
| `ai-ax/client` | `client`, `createLine`, `hydrate`, `leave` | browser |
| `ai-ax/client/ui` | `Slide`, `slide`, `Form`, `form`, `Paper`, `printOut`, `connect`, `useSnap`, `atom` | browser (React) |
| `ai-ax/client/ai` | `Chat`, `chat`, `MODELS` | browser (React) |
| `ai-ax/client/r2` | `Layout`, `Left`, `Main`, `Tree`, `Preview`, `drive` | browser (React) |
| `ai-ax/client/db` | `createGrid`, `useGrid`, `Sheet` | browser (React) |
| `ai-ax/server/db` | `createDB`, `r2Store`, `memStore`, `r2Form`, `listing` | Durable Object, Node |
| `ai-ax/server/r2` | `createR2`, `r2Files`, `r2Assets`, `r2Site`, `serve`, `listing` | worker, Durable Object, Node |
| `ai-ax/server/ui` | `createUI` | Durable Object, Node |
| `ai-ax/server/ai` | `createAI`, `listing` | worker, Durable Object |
| `ai-ax/test` | `test`, `service` | Node |
| `ai-ax/chore` | `sync`, `syncApp`, `structure`, `statements` | Node, inside this repository |
| `ai-ax/share` | paths and names both sides agree on (`LLM_PATH`, `STORAGE_PATH`, `ALIAS`, `BINDING`) | everywhere |

### Wiring on Cloudflare

The statements go in a file both sides import.

```ts
// prepare.ts
import { x } from 'ai-ax'
import { z } from 'zod'

export default x({ count: 0 }, { name: 'counter' })
        .machine('math', 'server')
        .prepare('get_tree', 'Return the whole tree', (q) => [q.dump([''])])
        .prepare('add', 'Add a number to count', { by: z.number() }, (q, $) => [q.into(q.math({ a: q.get('count'), b: $.by }), 1), q.set('count', q.reg('1')), q.say(q.reg('1'))])
```

The worker file exports the Hono app and the Durable Object class. The class is bound in the worker configuration under the name `v1`.

```ts
// index.ts
import { authHandler } from '@hono/auth-js'
import { Hono } from 'hono'
import { hono } from 'ai-ax/hono'
import { Server } from 'ai-ax/server'
import ai from './prepare'

export default new Hono().use('*', hono(ai, { own: ({ sub }) => sub })).use('/api/auth/*', authHandler())

export class PartyServer extends Server {
        ai = ai
        machines() {
                return { math: ({ a, b }) => (a ?? 0) + b }
        }
}
```

The browser connects once and renders from the tree.

```tsx
// client.tsx
import { createRoot } from 'react-dom/client'
import { client } from 'ai-ax/client'
import { connect, useSnap } from 'ai-ax/client/ui'
import ai from './prepare'

const App = () => <button onClick={() => void ai.add({ by: 1 })}>{useSnap().count ?? 0}</button>

connect(ai)
client(ai)
createRoot(document.getElementById('root')!).render(<App />)
```

The environment needs `AUTH_SECRET`, `AUTH_URL` (the public address of the site, ending in `/api/auth`) and, with the default Google provider, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. `hono(ai, config)` takes the following keys.

| key | default | meaning |
| --- | --- | --- |
| `own` | the user id | `({ env, sub, path }) => room`, empty string denies |
| `hooks` | none | `{ path, isOpen?, run(c, tools) }[]`; `tools` is `{ sub, url, own, mint, call }`, and `isOpen` skips the sign-in check |
| `open` | none | `(c) => boolean`, admits a request without a session |
| `login` | Auth.js sign-in page | `(c) => url`, where an anonymous page request is sent |
| `adapter` | none | `(env) => Adapter`; when given, its `getUser` must find the user on every request |
| `providers` | Google | Auth.js providers |
| `secret` | `env.AUTH_SECRET` | `(env) => string`, signs the session and the grant |
| `domain` | none | `(env) => string`, host tail shared by sibling sites so that they share the session cookie |
| `host` | request host | `(env) => string`, public host the Claude API reaches the MCP endpoint through |
| `endpoint` | `/api/mcp` | MCP endpoint path |
| `binding` | `v1` | Durable Object binding name |
| `name` | the name given to `x()` | MCP server name |
| `version` | `1.0.0` | MCP server version |
| `salt` | `authjs.mcp-token.<name>` | separates the grants of different services |
| `maxAge` | `3600` | grant lifetime in seconds |

The chat route is a hook. It receives `mint` and `url`, and passes them to `createAI().stream(...)` from `ai-ax/server/ai` together with the Claude API key, so the agent is sealed inside the one room that was just authorized.

### The whole stack in one Node process

The same `Server` subclass runs under Node with simulated browsers, sockets, object store and timers. This file needs no deployment.

```ts
import { z } from 'zod'
import { x } from 'ai-ax'
import { Server } from 'ai-ax/server'
import { service } from 'ai-ax/test'

const ai = x({ count: 0 }, { name: 'counter' })
        .machine('math', 'server')
        .prepare('add', 'Add a number to count', { by: z.number() }, (q, $) => [q.into(q.math({ a: q.get('count'), b: $.by }), 1), q.set('count', q.reg('1')), q.say(q.reg('1'))])

class Room extends Server {
        ai = ai
        machines() {
                return { math: ({ a, b }) => (a ?? 0) + b }
        }
}

const t = service({ ai, Server: Room }).sim({ title: 'two browsers and one room' })
const room = t.node('server1', 'server')
const alice = t.node('client1', 'client')
const bob = t.node('client2', 'client')

await room.boot()
await alice.boot()
await bob.boot()
await alice.feed({ form: 'add', input: { by: 2 } })
await bob.feed({ form: 'add', input: { by: 40 } })
await room.kill()
await room.boot()
await room.feed({ form: 'add', input: { by: 1 } })
await room.audit()
await alice.audit()
await bob.audit()

export default await t.done()
```

`pnpm run chore file.ts` in this repository registers a hook that lets Node import code written for the Workers runtime, runs the file and prints the report it exports. The run above ends with `ok file.ts steps 8 | intact 3/0`: three integrity checks held and none was broken. The meaning of each name is in the simulation section below.

## Edge replica database

`ai-ax/server/db` is SQLite compiled to WebAssembly, running inside the Durable Object of a room and replicated to an object store. The room is the only writer, the object store holds the database as an image plus a patch under two keys, every write is a compare-and-swap, and pages that are not in memory are fetched by range when a query touches them. Query results are published into the tree, so browsers render rows without holding the database.

```text
  Durable Object (one room)                        object store
 ┌─────────────────────────────┐                ┌───────────────────────┐
 │ SQLite (wasm) ── dirty pages ┼── save ──────▶ │ key 0   image | patch │
 │    ▲ page fault              │◀── range GET ─ │ key 1   image | patch │
 │    └ rows → views → tree ────┼──▶ browsers    └───────────────────────┘
 └─────────────────────────────┘        compare-and-swap on every PUT
```

```ts
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import * as Y from 'yjs'
import { createDB, memStore } from 'ai-ax/server/db'

const wasm = new WebAssembly.Module(readFileSync(createRequire(import.meta.url).resolve('wa-sqlite/dist/wa-sqlite.wasm')))
const store = memStore()
const open = async () => {
        const db = createDB({ wasm, store, doc: new Y.Doc() })
        await db.run({ type: 'open' })
        return db
}

const first = await open()
await first.run({ type: 'import', page: 'tasks', names: ['title', 'done'], rows: [['write the readme', '0'], ['ship it', '0']] })
await first.run({ type: 'cell', id: 'me', page: 'tasks', row: 1, col: 'done', text: '1', marks: [] })
console.log(JSON.stringify(await first.run({ type: 'save' })))
console.log(Object.entries(store.dump()).map(([key, part]) => `${key}: ${part.bytes.length} B`).join(', '))

const second = await open()
console.log(JSON.stringify(await second.run({ type: 'sql', text: 'select "title", "done" from "tasks"' })))

await second.run({ type: 'cell', id: 'me', page: 'tasks', row: 2, col: 'done', text: '1', marks: [] })
await second.run({ type: 'save' })
await first.run({ type: 'cell', id: 'me', page: 'tasks', row: 2, col: 'title', text: 'stale write', marks: [] })
console.log(await first.run({ type: 'save' }).then(() => 'saved', (error) => error.message))
```

`memStore()` is an in-memory object store with the same contract as `r2Store(bucket, prefix)`, so this file runs under Node. The output is the following.

```text
{"dirty":0,"next":0,"pages":6,"base":6,"kind":1,"gen":1,"head":0,"tag":"t1","other":1,"spare":null,"image":0,"root":"t1","lack":0,"doubt":null}
0: 927 B
[["title","done"],["write the readme","1"],["ship it","0"]]
store conflict
```

A second instance opened from the store reads what the first one saved. After the second instance saves, the first one is stale, and its save is rejected instead of overwriting newer data.

Every operation is compiled to a small program before it runs, and `listing()` returns all of them. The numbers below were observed in this repository: the first two on databases from 4 KiB to 6 MiB, the third by its database simulation (`pnpm run dst`) over 240 seeds.

| item | observed |
| --- | --- |
| objects read at start | 1 when the database fits in 2 MiB, 2 otherwise, 5 with 400 tables in 6 MiB, whose schema pages lie outside the first 2 MiB |
| writes per save | 1, and 0 when the content did not change |
| store calls per operation | 0.060 GET and 0.043 PUT (2740 and 1952 over 45776 operations) |
| size limit | 8192 pages of 4096 B |

## Deterministic simulation

`ai-ax/test` drives real code through generated histories and checks rules that can be counted. A seed decides the whole history, so a failure is replayed by its number, and the generated steps are logged in the same form as the steps of a hand-written scenario. The framework itself knows nothing about ai-ax: `test(world)` takes the rules of a world, and one `send` function answers what its nodes ask for. `service({ ai, Server })` is the ready-made world for a whole app.

```text
        seed ──▶ use × event × text  (32 regions)
                          │ steps
        ┌─────────────────┼──────────────────┐
        ▼                 ▼                  ▼
   server (restarts,  browsers (one or    object store
   crashes, sleeps)    two, reconnecting)  (failing calls)
        └────── judged after every step ─────┘
                          │
                     axes + log
```

```ts
import { z } from 'zod'
import { x } from 'ai-ax'
import { Server } from 'ai-ax/server'
import { service } from 'ai-ax/test'

const ai = x({ count: 0 }, { name: 'counter' })
        .machine('math', 'server')
        .prepare('add', 'Add a number to count', { by: z.number() }, (q, $) => [q.into(q.math({ a: q.get('count'), b: $.by }), 1), q.set('count', q.reg('1')), q.say(q.reg('1'))])

class Room extends Server {
        ai = ai
        machines() {
                return { math: ({ a, b }) => (a ?? 0) + b }
        }
}

export const { sim } = service({ ai, Server: Room })

const t = sim({ title: 'seed 7', seed: 7 })
const region = await t.explore({ seed: 7, turns: 12 })
const report = await t.done()

console.log(region.use, region.event, region.text, report.log.slice(3, 6).join(', '))

export default report
```

Seed 7 is the region `crowd` × `fault` × `ascii`, two browsers and a store whose calls fail, and its history starts with `client2 add {"by":8}, client1 add {"by":3}, server1 add {"by":6}`. `pnpm run chore file.ts` ends with `ok file.ts steps 27 | blind 10/0 durable 1/0 fence 20/0 frame 10/0 intact 1/0 link 20/0 near 40/0 once 2/0 refs 20/0 seat 10/0 stack 20/0 stamp 10/0 state 20/0 still 2/0`, the times each rule held and was broken. `pnpm run chore seed file.ts 0-31 12` runs all 32 regions: 876 steps and no rule broken.

| axis      | what is checked |
| --- | --- |
| `near` `back` `woken` | every connected browser holds the same tree as the server, also after it reconnects and after the server slept |
| `state` `refs` `pair` `home` `copy` `stack` `seat` | the tree keeps its declared types, and its references, pages, tables and layout agree with each other |
| `done` `half` `known` | an accepted input is in the table or the layout, a rejected one changes nothing, and an existing item is never reported as missing |
| `frame` `blind` `stamp` | an input changes only the page it names, every kind of change has a judgement of its own, and only changed rows get a new update time |
| `undo` `redo` `vain` `open` | undo returns to before the edit and redo to after it, an input without effect uses no undo step, and an open row stays the same row |
| `both` `two` | two people who edit the same text both keep their input, and the undo of one leaves the edit of the other |
| `durable` `once` `intact` | a room that starts again holds what was saved or shown, a save without changes writes nothing, and the stored database passes its own integrity check |
| `still` | a connected room without input sends no message, reads and writes nothing, and leaves no timer |
| `fence` `link` `shelf` `guest` | nothing outside the user's own files is touched, what is published is what is shown as published, the file list matches the store, and a form answer arrives once |

A seed range is reported with the axes: how often each statement was accepted and refused, the rules that were never judged, and the input fields that were never accepted.

The `chore` command of this repository holds the tooling around this: it registers the hook for importing Workers code under Node and runs scenario files and seed ranges, and `ai-ax/chore` has the functions that render package trees, compiled statements and simulation results as Markdown.
