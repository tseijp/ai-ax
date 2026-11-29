import * as Y from 'yjs';
export type Clock = [client: number, clock: number];
export declare const clockOf: (doc: Y.Doc) => Clock;
export declare const reached: (doc: Y.Doc, [client, clock]: Clock) => Promise<void>;
