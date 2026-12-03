import { emit, state } from '@ai-ax/client-share'
import { AREA, FILES, isDrive, isFolder, localOf } from '@ai-ax/client-r2-share'
import { closed, goto, named, put, toggled } from '@ai-ax/client-r2-compiler-plan-share'
import type { Code } from '@ai-ax/share'
import type { Entry, Event } from '@ai-ax/client-r2-share'
import type { Snap } from '@ai-ax/client-r2-compiler-plan-share'

const _shown = (entry: Entry): Code => emit('open', { id: entry.id, kind: entry.site ? entry.kind : '' })

export const nav: Record<string, (event: Event, snap: Snap) => Code[]> = {
        route: (event, snap) => {
                const codes = goto(snap, event, event.isBoot ? [AREA, 'routed'] : null)
                return codes.length === 0 && event.isBoot ? nav.routed(event, snap) : codes
        },
        routed: (_, snap) => [emit('watch'), ...named(localOf(snap).calls.sync, {})],
        seen: ({ mode, folder, file }, snap) => (file === '' && isDrive(mode) ? [put(snap, { last: { mode, folder, file } })] : []),
        back: (_, snap) => [...closed(snap), ...goto(snap, localOf(snap).last)],
        mode: ({ mode }, snap) => [...closed(snap), ...named(localOf(snap).calls.mode, { mode })],
        folder: ({ id, isFold }, snap) => [...closed(snap), ...named(localOf(snap).calls.folder, { path: id }), ...(isFold ? [state({ expand: toggled(snap.expand, id) })] : [])],
        pick: ({ id }, snap) => {
                const found: Entry | undefined = snap[`${FILES}${id}`]
                if (!found) return []
                return [...closed(snap), ...goto(snap, found.kind === localOf(snap).self ? { file: id } : { folder: found.parent })]
        },
        select: ({ id }, snap) => {
                const found: Entry | undefined = snap[`${FILES}${id}`]
                const isOwn = !!localOf(snap).calls.file && !!found && !found.trashed && found.kind === localOf(snap).self
                if (isOwn) return [...closed(snap), ...goto(snap, { file: id })]
                return snap.mode && isDrive(snap.mode) ? [state({ picked: id })] : []
        },
        open: ({ id }, snap) => {
                const found: Entry | undefined = snap[`${FILES}${id}`]
                if (!found || found.trashed) return []
                return isFolder(found) ? goto(snap, { folder: id }) : [_shown(found)]
        },
        // @MEMO entered / opened は error を alert へ出すこと。result?.id が無い時に [] を返すだけにすると、作成の失敗が画面に出ない (#53)
        entered: ({ result, error }, snap) => (error ? [emit('alert', error)] : result?.id ? goto(snap, { folder: result.id }) : []),
        opened: ({ result, error }, snap) => {
                if (error) return [emit('alert', error)]
                if (!result?.id) return []
                return result.kind === localOf(snap).self ? goto(snap, { file: result.id }) : [_shown(result)]
        },
}
