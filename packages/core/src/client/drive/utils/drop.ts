import { dropEvent } from '../../share/gesture/drop'
import { createOver } from './over'
export interface Dropped {
        path: string
        file: File | null
}
const isFileDrag = (e: DragEvent) => !!e.dataTransfer?.types.includes('Files')
const readBatch = (reader: FileSystemDirectoryReader) => new Promise<FileSystemEntry[]>((res) => reader.readEntries(res))
const readAll = async (dir: FileSystemDirectoryEntry) => {
        const reader = dir.createReader()
        const out: FileSystemEntry[] = []
        let batch = await readBatch(reader)
        while (batch.length > 0) {
                out.push(...batch)
                batch = await readBatch(reader)
        }
        return out
}
const readFile = (entry: FileSystemFileEntry) => new Promise<File>((res) => entry.file(res))
const visit = async (entry: FileSystemEntry, base: string, out: Dropped[]) => {
        const path = base === '' ? entry.name : `${base}/${entry.name}`
        if (entry.isFile) return void out.push({ path, file: await readFile(entry as FileSystemFileEntry) })
        out.push({ path, file: null })
        for (const kid of await readAll(entry as FileSystemDirectoryEntry)) await visit(kid, path, out)
}
const walk = async (dt: DataTransfer | null): Promise<Dropped[]> => {
        const roots = Array.from(dt?.items ?? []).map((i) => i.webkitGetAsEntry()).filter((e): e is FileSystemEntry => !!e)
        const out: Dropped[] = []
        for (const e of roots) await visit(e, '', out)
        return out
}
export const createFileDrop = (zone: string, onDrop: (items: Dropped[], drop: string) => void, canDrop: () => boolean = () => true) => {
        const over = createOver()
        const begin = () => over.begin(zone, () => !canDrop())
        const during = () => over.move(g.value[0], g.value[1])
        const finish = () => {
                const drop = g.event.type === 'drop' ? over.read() : null
                over.end()
                if (drop === null) return
                void walk(g.event.dataTransfer).then((items) => onDrop(items, drop))
        }
        const g = dropEvent(() => {
                if (g.isDropStart) begin()
                if (g.isDropping) during()
                if (g.isDropEnd) finish()
        }, isFileDrag)
        return g.ref as (el: Element | null) => void
}
