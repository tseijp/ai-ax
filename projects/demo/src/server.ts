import { Server } from 'ai-ax/server'
import ai from './prepare'

const LINES = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6],
]

const CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8]

const EMPTY = { ...Object.fromEntries(CELLS.map((at) => [at, ''])), turn: 'o', status: '' }

const winnerOf = (cells: string[]): string => {
        const line = LINES.find(([a, b, c]) => cells[a] !== '' && cells[a] === cells[b] && cells[a] === cells[c])
        if (line) return cells[line[0]]
        return cells.every((mark) => mark !== '') ? 'draw' : ''
}

const placed = (cell: number, tree: Record<string, any>) => {
        const cells: string[] = CELLS.map((at) => tree[at] ?? '')
        const turn: string = tree.turn ?? 'o'
        const win = winnerOf(cells.map((mark, at) => (at === cell ? turn : mark)))
        if (tree.status) return { tree: '{}', text: `finished: ${tree.status}` }
        if (cells[cell]) return { tree: '{}', text: `taken: ${cell}` }
        return { tree: JSON.stringify({ [cell]: turn, turn: turn === 'o' ? 'x' : 'o', status: win }), text: `placed at ${cell}${win ? ` / result: ${win}` : ''}` }
}

const game = ({ type, cell = 0, tree = '{}' }: { type: string; cell?: number; tree?: string }) => (type === 'reset' ? { tree: JSON.stringify(EMPTY), text: 'board reset' } : placed(cell, JSON.parse(tree)))

export class PartyServer extends Server {
        ai = ai
        machines() {
                return { game }
        }
}
