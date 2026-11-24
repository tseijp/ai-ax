import { CHUNK, PAGE } from '@ai-ax/server-db-share'

export const chunkOf = (pgno: number) => Math.floor((pgno - 1) / CHUNK)

export const sliceOf = (chunk: Uint8Array, pgno: number) => {
        const at = ((pgno - 1) % CHUNK) * PAGE
        return chunk.subarray(at, at + PAGE)
}

export const isSame = (left: Uint8Array, right: Uint8Array) => {
        if (left.length !== right.length) return false
        for (let at = 0; at < left.length; at++) if (left[at] !== right[at]) return false
        return true
}
