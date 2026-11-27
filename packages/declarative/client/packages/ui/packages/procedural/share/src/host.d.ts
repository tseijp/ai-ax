import type { Code } from '@ai-ax/share';
export declare const OPS: string[];
export declare const OP: Record<string, number>;
export declare const state: (next: Record<string, any>, isLocal?: boolean) => Code;
export declare const call: (name: string, input?: any, reply?: [area: string, type: string] | null) => Code;
export declare const emit: (type: string, detail?: any) => Code;
export interface Source {
    snap(): Record<string, any>;
    subscribe(fan: () => void): () => void;
    get(key: string): any;
    set(key: string, value: any): void;
    call(name: string, input?: any): Promise<any>;
}
export declare const connect: (source: Source, t?: (text: string) => string) => void;
export declare const translate: (text: string) => string;
export declare const snap: () => Record<string, any>;
export declare const subscribe: (fan: () => void) => () => undefined;
export declare const patch: (next: Record<string, any>, isLocal?: boolean) => void;
export declare const on: (area: string, handler: (event: any) => any) => undefined;
export declare const fire: (area: string, event: any) => any;
export declare const run: (bytes: Uint8Array) => any[];
export declare const useSnap: () => Record<string, any>;
export declare const useValue: (key: string) => any;
