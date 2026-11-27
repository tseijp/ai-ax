# ai-ax

A library for building a web app that a person and an AI agent operate as the same user, on Hono and Cloudflare.

Three words carry it. A **statement** is an operation declared once: the same declaration is the click handler in the browser and the MCP tool the LLM calls. The **tree** is the one realtime state both of them read and write. A **machine** is a named executor that lives on one side, the server or the browser; a statement is compiled into a small program, and each instruction runs on the side where its machine lives.

```text
        person                               AI agent
          │ click                               │ MCP tool call
          ▼                                     ▼
   ┌─────────────────── one statement ───────────────────┐
   │   compiled once into a program of machine calls     │
   └──────────────┬───────────────────────┬──────────────┘
                  ▼                       ▼
        machines in the browser    machines on the server
                  └────────── one tree ───┘
                     (synced to every screen)
```

## Why

An AI agent has become one more user of a web site. When the agent is given a second route beside the browser, everything doubles: two sets of operations, two ways to authenticate, two places for the same bug. The two copies drift, and the drift is found later in a log.

ai-ax removes the second copy. The person and the agent read the same tree and call the same statements, so an operation is implemented in one place and what the agent does appears on the person's screen while it happens.

The one place where the two users really differ is authentication, because a request from the LLM cannot carry the browser's session. That gap is closed with a signed grant: the worker mints it when the person sends a prompt, the LLM returns it on every tool call, and nothing runs before the signature and the owner are checked.

## What

### The loop

```mermaid
sequenceDiagram
    autonumber
    participant Browser
    participant Worker as Worker (hono(ai))
    participant DO as Durable Object (Server / yjs)
    participant Claude as Claude API

    Browser->>Worker: websocket /parties/v1/main (session cookie)
    Worker->>Worker: session gives sub, the adapter's getUser, own({ sub, path }) gives the room
    alt no session or no stored user
        Worker-->>Browser: 401 (a page request is redirected to login)
    else signed in
        Worker->>DO: forward, alias rewritten to the owned room
        DO->>DO: on start, run the open statement when one is declared
        DO-->>Browser: yjs sync (tree = screen)
    end

    Browser->>DO: a statement whose next instruction belongs to the server
    DO->>DO: run the server machines, write the tree
    DO-->>Browser: yjs sync and the result

    Browser->>Worker: POST to a hook { prompt } (session cookie)
    Worker->>Worker: mint a grant jwt { sub, path }
    Worker->>Claude: messages + mcp_servers { url: /api/mcp, authorization_token: grant }
    loop every tool call
        Claude->>Worker: POST /api/mcp (Bearer grant)
        Worker->>Worker: verify the signature, getUser, own() gives the room
        Worker->>DO: { name, input }
        DO->>DO: run the same statement the screen calls
        DO-->>Browser: yjs sync (the agent's move appears on screen)
        DO-->>Claude: tool result
    end
    Claude-->>Worker: streamed reply
    Worker-->>Browser: text stream
    DO->>DO: after the last change, run the save statement when one is declared
```

### Statement, tree, machine

`x(state, config)` returns the `ai` object. `.machine(name, side)` names an executor and the side it lives on. `.prepare(name, description, shape, build)` declares a statement: `shape` is a zod shape for the input, and `build` returns the instructions. An instruction is a machine call (`q.math(...)`), a tree write (`q.set`), a value (`q.say`), or control flow, and values move between instructions through registers (`q.into`, `q.reg`). The description is what the LLM reads; a statement prepared with an empty description stays callable and is not offered as a tool.

The file below runs as it is with Node. It keeps a server and a browser in one process and passes yjs updates between them by hand, which is the only thing a deployment does differently.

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

console.log('tools ', JSON.stringify(ai.tools().map(({ name, description }) => ({ name, description }))))
console.log('hops  ', ai.cost('add'))
console.log('client', await client.call('add', { by: 2 }))
console.log('server', await server.call('add', { by: 40 }))
console.log('tree  ', client.get('count'), server.get('count'))
```

```text
tools  [{"name":"add","description":"Add a number to count and show the result"}]
hops   2
toast in the browser: 2
client 2
toast in the browser: 42
server 42
tree   42 42
```

The call from the browser and the call from the server return the same value, show the same toast and leave the same tree, because both ran the same program. When the next step belongs to the other side, the rest of the program travels there over the shared doc and the result travels back; `ai.cost(name)` tells how many times a statement crosses.

```text
 browser                              server
 ai.add({ by: 2 })
   │ the first step belongs to the server
   ├────── the program ──────────────▶ math · set count
   │                                   the next step belongs to the browser
   ◀────── the rest ───────────────── │
 toast · say                           │
   └────── 2 ────────────────────────▶ └────── 2 ──▶ the caller
```

While a statement is on the server it holds every server machine it uses. Two statements that share a machine therefore never interleave there, whether they arrived from two browsers or from a browser and the agent.

The tree is read and written as plain properties of `ai` (`ai.count`, `ai.count = 3`); a write reaches every connected browser and the agent's next observation. The tree lives in the connected browsers and in the memory of the Durable Object. What has to outlive both is written by a statement named `save` and restored by a statement named `open`, which the server runs by itself when they are declared: `open` once on start, `save` 2.8 seconds after the last change and at least every 28 seconds while changes continue.

### Who may enter

Every request is resolved to a room by one function, `own({ env, sub, path })`, which answers the room this user owns at that path; an empty answer denies. Two credentials exist, both signed with `AUTH_SECRET`.

| path                    | credential                   | issued by                                     | checked by                                                |
| ----------------------- | ---------------------------- | --------------------------------------------- | --------------------------------------------------------- |
| Browser to Worker       | session cookie (Auth.js jwt) | `/api/auth` (Google by default)               | the session, then the adapter's `getUser`                 |
| LLM to Worker (MCP)     | grant jwt `{ sub, path }`    | `mint(path)` inside a hook, once per prompt   | signature, `getUser` and `own` before every tool call     |
| Worker to Durable Object | a header derived from the secret | the worker                                | the Durable Object, which otherwise runs only statements on its allow list |

Browsers always connect to the alias room `main` and the worker rewrites it to the owned room, so a client never chooses a real room name. The LLM cannot choose the contents of the grant, and changing it breaks the signature.

## How

### Entries

| entry             | main exports                                             | where it runs           |
| ----------------- | -------------------------------------------------------- | ----------------------- |
| `ai-ax`           | `x`                                                      | everywhere              |
| `ai-ax/client`    | `client`, `hydrate`, `leave`                             | browser                 |
| `ai-ax/client/ui` | `connect`, `useSnap`, `Chat`, `Layout`, `Excel`, `Form`, `Plan`, `Slide` | browser (React) |
| `ai-ax/client/db` | `createGrid`, `useGrid`, `Sheet`                         | browser (React)         |
| `ai-ax/hono`      | `hono`, `userSub`                                        | Worker                  |
| `ai-ax/server`    | `Server`, `configure`                                    | Durable Object          |
| `ai-ax/server/db` | `createDb`, `r2Store`, `memStore`                        | Durable Object, Node    |
| `ai-ax/server/ui` | `createDrive`, `r2Files`, `memFiles`                     | Durable Object          |
| `ai-ax/server/ai` | `createAi`                                               | Worker, Durable Object  |
| `ai-ax/test`      | `test`, `database`, `service`                            | Node                    |
| `ai-ax/chore`     | `register`, `run`                                        | Node                    |
| `ai-ax/share`     | the constants both sides agree on (paths, names)         | everywhere              |

### Wiring on Cloudflare

Three files are enough. The first is bundled into both the browser and the worker, so it holds declarations only; what a machine does on the server is given by the Durable Object class and never reaches the browser bundle.

```ts
// prepare.ts
import { x } from 'ai-ax'
import { z } from 'zod'

export default x({ count: 0 }, { name: 'counter' })
        .machine('math', 'server')
        .prepare('add', 'Add a number to count', { by: z.number() }, (q, $) => [q.into(q.math({ a: q.get('count'), b: $.by }), 1), q.set('count', q.reg('1')), q.say(q.reg('1'))])
```

```ts
// index.ts (worker and Durable Object)
import { Hono } from 'hono'
import { hono } from 'ai-ax/hono'
import { Server } from 'ai-ax/server'
import ai from './prepare'

export default new Hono().use('*', hono(ai, { own: ({ sub }) => sub }))

export class Room extends Server {
        ai = ai
        devices() {
                return { math: ({ a, b }) => (a ?? 0) + b }
        }
}
```

```tsx
// client.tsx (browser)
import { client } from 'ai-ax/client'
import { connect, useSnap } from 'ai-ax/client/ui'
import ai from './prepare'

connect(client(ai))

export const App = () => {
        const { count } = useSnap()
        return <button onClick={() => ai.add({ by: 1 })}>{count}</button>
}
```

The worker expects a Durable Object binding named `v1` that points at the exported class, and the environment needs `AUTH_SECRET` and the OAuth client credentials. `hono(ai, config)` handles `/api/auth/*`, the MCP endpoint, the websocket under `/parties/*` and the hooks, and lets every other request through to the app's own routes once the session resolves to a stored user; an anonymous page request is redirected to the login page and any other anonymous request is answered with 401.

| key       | default                              | meaning                                                              |
| --------- | ------------------------------------ | -------------------------------------------------------------------- |
| own       | the user id                          | `({ env, sub, path }) => room`, an empty string denies               |
| adapter   | none                                 | `(env) => Auth.js adapter`; its `getUser` gates every request        |
| hooks     | none                                 | `{ path, run(c, tools), isOpen }[]`; `tools` gives `sub`, `own`, `mint`, `call`, `url` |
| open      | none                                 | `(c) => boolean`, admits a request without a session                 |
| login     | the Auth.js sign-in page             | `(c) => url` an anonymous page request is redirected to              |
| providers | Google                               | Auth.js providers                                                    |
| secret    | `env.AUTH_SECRET`                    | `(env) => string`, signs the session and the grant                   |
| domain    | none                                 | `(env) => string`, host tail that shares the session cookie          |
| host      | the request host                     | `(env) => string`, public host the LLM reaches the MCP endpoint through |
| endpoint  | `/api/mcp`                           | MCP endpoint path                                                    |
| binding   | `v1`                                 | Durable Object binding name                                          |
| maxAge    | `3600`                               | lifetime of the grant in seconds                                     |
| salt      | `authjs.mcp-token.` + name           | separates the grants of different apps                               |
| name, version | the name given to `x`, `1.0.0`   | MCP server name and version                                          |

A hook is where the app talks to the LLM. `tools.mint(path)` returns the grant and `tools.url` the public MCP address, and both are handed to the Claude API as an MCP server; `createAi()` from `ai-ax/server/ai` does that call and streams the reply back as text.

## The edge replica database

`ai-ax/server/db` is a SQLite database that runs inside the Durable Object of a room and keeps its pages in object storage. A room is one database, object storage is the only durable copy, and the browsers receive the rows they look at through the tree.

```text
 Durable Object (memory)                      object storage
 ┌───────────────────────┐   save: 1 PUT     ┌───────────────────────────┐
 │ SQLite                │ ────────────────▶ │ 0  image  (pages, packed) │
 │ pages loaded so far   │                   │ 1  patch  (changed pages) │
 │ changed pages         │ ◀──────────────── └───────────────────────────┘
 └───────────────────────┘   start: 1-2 GET, later pages on demand
```

Every operation is a typed value handed to `run`. A save is one conditional PUT: it carries the tag of what was read, so a writer that has not seen the latest save is refused instead of overwriting it. While the database is small the whole image is rewritten; once it has grown, only the changed pages are written as a patch until they are folded back into the image. On start only the head of each object is read, and a page that is not in memory yet is fetched when a query first needs it.

The file below runs with Node. `memStore()` stands in for the bucket; `r2Store(bucket, prefix)` is the one used on Cloudflare.

```ts
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import * as Y from 'yjs'
import { createDb, memStore } from 'ai-ax/server/db'

const wasm = new WebAssembly.Module(readFileSync(createRequire(import.meta.url).resolve('wa-sqlite/dist/wa-sqlite-async.wasm')))
const store = memStore()
const open = async () => {
        const db = createDb({ wasm, store, doc: new Y.Doc() })
        await db.run({ type: 'open' })
        return db
}

const first = await open()
await first.run({ type: 'import', page: 'tasks', names: ['title', 'done'], rows: [['write the readme', '0'], ['ship it', '0']] })
await first.run({ type: 'cell', id: 'me', page: 'tasks', row: 1, col: 'done', text: '1', marks: [] })
await first.run({ type: 'save' })
console.log('objects ', Object.entries(store.dump()).map(([key, part]) => `${key}: ${part.bytes.length} B`).join(', '))

const second = await open()
console.log('reopened', JSON.stringify(await second.run({ type: 'sql', text: 'select "title", "done" from "tasks"' })))

await second.run({ type: 'cell', id: 'me', page: 'tasks', row: 2, col: 'done', text: '1', marks: [] })
await second.run({ type: 'save' })
await first.run({ type: 'cell', id: 'me', page: 'tasks', row: 2, col: 'title', text: 'stale write', marks: [] })
console.log('stale   ', await first.run({ type: 'save' }).then(() => 'saved', (error) => error.message))
```

```text
objects  0: 586 B
reopened [["title","done"],["write the readme","1"],["ship it","0"]]
stale    store conflict
```

The second instance started from the stored object alone and saw the edit. The first instance, which had not read the second one's save, was refused.

These are the counts observed over 100 seeds of the simulation described next. Starting a database took 1 GET while it was small and 2 once it had grown, with one more when the schema itself had grown large. A save took at most 1 PUT, and a save after which nothing had changed took none. Counting a PUT as 12.5 GET, the total came to 0.997 of what saving and loading the whole file every time would have cost.

## The deterministic simulation

`ai-ax/test` runs a system on a simulated object store and a simulated clock, with injected faults, and decides whether it was correct. It does not depend on the rest of the library: a world is described by the kinds of node it has, and a node is anything that can boot, take an input, save, and print its content.

```text
            the same inputs
     ┌───────────┼────────────────┐
     ▼           ▼                ▼
   node         twin            probe
 faults,      no faults      a fresh boot from
 crashes,                    a copy of the store
 rivals
     └── equal results? ──┘       │
     └── equal to what the store alone gives back? ──┘
```

A seed decides the scenario: how the node is used (one user, several at once, long pauses, large inputs), which event hits it (a crash during a save, a failing request, a second writer, a restart), and how large the inputs are. The same seed always produces the same steps, and a hand-written scenario uses the same steps as the generated ones.

The file below runs with Node. It runs one generated scenario against the database, then a hand-written one in which the save is lost while the node dies, then a whole app: the real `Server` class on a simulated Durable Object with two browsers.

```ts
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { z } from 'zod'
import { x } from 'ai-ax'
import { register } from 'ai-ax/chore'
import * as product from 'ai-ax/server/db'
import { database, service } from 'ai-ax/test'

register()

const wasm = new WebAssembly.Module(readFileSync(createRequire(import.meta.url).resolve('wa-sqlite/dist/wa-sqlite-async.wasm')))
const passed = (report) => JSON.stringify(Object.fromEntries(Object.keys(report.axes).map((axis) => [axis, `${report.axes[axis].pass}/${report.axes[axis].pass + report.axes[axis].fail}`])))
const db = database({ ...product, wasm })

const seeded = db.sim({ title: 'seed 7' })
const region = await seeded.explore({ seed: 7, turns: 12 })
console.log('seed 7 ', region.use, region.event, passed(await seeded.done()))

const t = db.sim({ title: 'the save is lost while the node dies' })
const node = t.node('do1', 'do')
await node.boot()
await node.feed({ form: 'import', input: { page: 'tasks', names: ['title'], rows: [['a'], ['b']] } })
await node.flush()
await node.feed({ form: 'import', input: { page: 'tasks', names: ['title'], rows: [['c']] } })
await t.hold('main', 'put')
await node.flushing()
await node.kill()
await t.release('lose')
await node.boot()
await node.audit()
console.log('crash  ', passed(await t.done()))

const { Server } = await import('ai-ax/server')
const ai = x({ count: 0 }, { name: 'counter' })
        .machine('math', 'server')
        .prepare('add', 'Add a number to count', { by: z.number() }, (q, $) => [q.into(q.math({ a: q.get('count'), b: $.by }), 1), q.set('count', q.reg('1')), q.say(q.reg('1'))])

class Room extends Server {
        ai = ai
        devices() {
                return { math: ({ a, b }) => (a ?? 0) + b }
        }
}

const s = service({ ai, Server: Room }).sim({ title: 'two browsers and one room' })
const room = s.node('server1', 'server')
const alice = s.node('client1', 'client')
const bob = s.node('client2', 'client')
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
console.log('service', passed(await s.done()))
```

```text
seed 7  bulk crash {"可用":"13/13","回数":"27/27","再現":"5/5","compile":"4/4","堅牢":"5/5","writer":"1/1","検査":"2/2","永続":"1/1"}
crash   {"可用":"6/6","回数":"10/10","再現":"3/3","compile":"2/2","堅牢":"3/3","writer":"1/1","検査":"2/2","永続":"1/1"}
service {"可用":"7/7","回数":"8/8","compile":"3/3","堅牢":"3/3","再現":"6/6","原子":"1/1","検査":"3/3"}
```

`register()` from `ai-ax/chore` lets Node import code written for a worker, which is what allows the third part to use the same class that is deployed. A report counts, for each axis, how many checks passed.

| axis    | what is checked                                                                                   |
| ------- | ------------------------------------------------------------------------------------------------- |
| compile | the same input compiles to the same bytes                                                         |
| 再現    | the node answers as its twin does, and holds what an instance that never used the store holds     |
| 永続    | what boots from a copy of the store after a save equals the content at that save                  |
| 原子    | after a crash or a refused input the content is the state before or the state after, never between |
| writer  | a node that has not read another node's save cannot overwrite it                                  |
| 検査    | a copy of the store boots and passes its own integrity check                                      |
| 堅牢    | no internal exception text reaches the caller                                                     |
| 可用    | a call resolves when no fault was injected                                                        |
| 回数    | the declared limits of GET and PUT hold, and a save without a change does not PUT                 |
