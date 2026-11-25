import type { Sheet } from '@ai-ax/server-db-share';
export declare const IMAGE = 1;
export declare const PATCH = 2;
export declare const HEADER = 32;
export interface Head {
    kind: number;
    gen: number;
    pages: number;
    count: number;
    sum: number;
    size: number;
    base: string;
    sizes: number[];
}
export declare const pack: (bytes: Uint8Array) => Promise<Uint8Array<ArrayBuffer>>;
export declare const unpack: (bytes: Uint8Array) => Promise<Uint8Array<ArrayBuffer>>;
export declare const readHead: (bytes: Uint8Array) => Head | null;
export declare const offsetOf: (head: Head, index: number) => number;
export declare const encodeImage: (gen: number, pages: number, parts: Uint8Array[]) => {
    bytes: Uint8Array<ArrayBuffer>;
    sum: number;
};
export declare const encodePatch: (gen: number, pages: number, base: string, sheets: Sheet[]) => Promise<{
    bytes: Uint8Array<ArrayBuffer>;
    sum: number;
}>;
export declare const decodePatch: (bytes: Uint8Array, head: Head) => Promise<Sheet[] | null>;
