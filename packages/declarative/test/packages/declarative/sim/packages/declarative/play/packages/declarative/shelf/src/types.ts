export type Json = number | string | boolean | null | Json[] | { [k: string]: Json }

export type Texts = Record<string, [text: string, mime: string, etag: string, isSheet: boolean]>

export interface Shelf {
        files: string[]
        texts: Texts
}
