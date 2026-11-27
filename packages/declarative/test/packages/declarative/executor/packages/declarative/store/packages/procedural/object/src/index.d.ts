import type { Listing, Tally } from '@ai-ax/test-share';
export interface Entry {
    bytes: Uint8Array;
    tag: string;
    meta: any;
    at: number;
}
export interface Call {
    store: string;
    node: string;
    id: string;
    verb: string;
    keys: string[];
    sign: string;
    size: number;
    fault: string;
    isDone: boolean;
    isRepeat: boolean;
    isBilled?: boolean;
}
export interface Trap {
    store: string;
    verb: string;
    nth: number;
    key: string;
}
type Apply = (objects: Map<string, Entry>, call: Call, args: any[], tag: string, now: number) => any;
export declare const callOf: (verb: string, store: string, id: string, args: any[], tag: string) => Call;
export declare const applyOf: Apply;
export declare const takeOf: (traps: Trap[], call: Call) => string;
export declare const forkOf: (source: Map<string, Entry>, target: Map<string, Entry>, keys: string[] | null) => Map<string, Entry>;
export declare const listOf: (objects: Map<string, Entry>) => Listing;
export declare const sumsOf: (objects: Map<string, Entry>) => Record<string, string>;
export declare const digestOf: (objects: Map<string, Entry>) => string;
export declare const tallyOf: (calls: Call[]) => Tally;
export {};
