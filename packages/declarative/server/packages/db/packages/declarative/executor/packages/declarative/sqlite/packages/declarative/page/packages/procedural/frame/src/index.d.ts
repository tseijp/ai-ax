export declare const chunkOf: (pgno: number) => number;
export declare const sliceOf: (chunk: Uint8Array, pgno: number) => Uint8Array<ArrayBufferLike>;
export declare const isSame: (left: Uint8Array, right: Uint8Array) => boolean;
