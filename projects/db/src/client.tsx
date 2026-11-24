import { createRoot } from 'react-dom/client'
import * as Y from 'yjs'
import YProvider from 'y-partyserver/provider'
import { createGrid } from 'ai-ax/client/db'

const t = (text: string) => text

const doc = new Y.Doc()

const send = (op: object) =>
        fetch('/api/op', { method: 'POST', body: JSON.stringify(op) })
                .then((res) => res.json() as Promise<{ value?: any; error?: string }>)
                .then((out) => (out.error ? Promise.reject(new Error(out.error)) : out.value))

const grid = createGrid({ doc, id: `u${doc.clientID}`, send })

const BAND: [label: string, event: { type: string; [key: string]: any }][] = [
        [t('ページを追加'), { type: 'add', kind: 'page', base: t('ページ') }],
        [t('行を追加'), { type: 'add', kind: 'row' }],
        [t('列を追加'), { type: 'add', kind: 'col', base: t('列') }],
        [t('保存'), { type: 'save' }],
        [t('開き直す'), { type: 'open' }],
]

const App = () => (
        <main>
                <nav>
                        {BAND.map(([label, event]) => (
                                <button key={label} onMouseDown={(e) => e.preventDefault()} onClick={() => void grid.dispatch(event)}>
                                        {label}
                                </button>
                        ))}
                </nav>
                <grid.Grid className="grid" label="label" head="head" cell="cell" select="select" editor="editor" handle="handle" mark="mark" asset="/asset/" />
        </main>
)

new YProvider(location.host, 'demo', doc, { party: 'db' })

createRoot(document.getElementById('root')!).render(<App />)
