interface Input {
        db: { run: (op: any) => Promise<any>; moves: () => { moves: any[]; schema: any[]; was: any[] | null } }
        grid: { run: (op: any) => Promise<any>; log: () => [from: object, to: object] | null }
        refs: Record<string, any>
}

const _BACK = ['undo', 'redo']

export const createBook = ({ db, grid, refs }: Input) => {
        let _queue: Promise<any> = Promise.resolve()
        const _line = (job: () => Promise<any>) => {
                const _done = _queue.then(job)
                _queue = _done.catch(() => {})
                return _done
        }
        const _logged = async (id?: string, turn?: number) => {
                const _log = grid.log()
                if (_log) await db.run({ type: 'log', id, turn, from: _log[0], to: _log[1] })
        }
        const _followed = async (op: any, turn?: number) => {
                const { moves: _moves, schema: _schema, was: _was } = db.moves()
                if (!_moves.length && !_was) return
                const _isBack = _BACK.includes(op.type)
                const _notes = await grid.run({ type: 'follow', moves: _moves, schema: _schema, was: _was, refs, back: _isBack })
                if (!_isBack) return _logged(op.id, turn)
                if (_notes) await db.run({ type: 'blend', id: op.id, redo: op.type === 'redo', notes: _notes })
        }
        const _made = async (op: any, turn?: number) => {
                const _out = await db.run({ ...op, turn, now: `${new Date(op.sent ?? Date.now()).toISOString().slice(0, 16)}Z` })
                await _followed(op, turn)
                return _out
        }
        const _laid = async (op: any, turn?: number) => {
                const _told = await grid.run({ ...op, refs, schema: db.moves().schema })
                await _logged(op.who, turn)
                return _told
        }
        const _mended = async () => {
                const _lone = await grid.run({ type: 'mend', refs, schema: db.moves().schema })
                for (const [page, names] of _lone) await _made({ type: 'page.add', id: 'none', page, names })
                return _lone.length
        }
        return {
                db: (op: any, _?: any, turn?: number, from?: string) => _line(() => _made({ ...op, id: op.id ?? from }, turn)),
                grid: (op: any, _?: any, turn?: number, from?: string) => _line(() => (op.type === 'mend' ? _mended() : _laid({ ...op, who: op.who ?? from }, turn))),
        }
}
