export interface Codec {
    encodeStateVector: (doc: any) => Uint8Array;
    encodeStateAsUpdate: (doc: any, vector?: Uint8Array) => Uint8Array;
    applyUpdate: (doc: any, update: Uint8Array, origin?: any) => void;
}
export declare const createPeer: (codec: Codec, doc: any, socket: any, within: (job: () => any) => any) => {
    close(): void;
};
