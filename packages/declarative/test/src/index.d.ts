import { hashOf } from '@ai-ax/test-executer';
import type { Given } from '@ai-ax/test-node';
import type { Region, Report, Statement, Step, World } from '@ai-ax/test-share';
export interface Input {
    send: (request: any[]) => any;
    title?: string;
    from?: string;
    trace?: (step: Step) => void;
}
interface Layer {
    world: World;
    statements: Record<string, Statement>;
}
export declare const test: (given?: any) => {
    layer: () => Layer;
    listing: () => {
        [k: string]: any[][];
    };
    start: (input: Input) => {
        step: (found: Step) => Promise<any>;
        now: () => number;
        tick: (...args: any[]) => Promise<any>;
        fail: (...args: any[]) => Promise<any>;
        hold: (...args: any[]) => Promise<any>;
        release: (...args: any[]) => Promise<any>;
        copy: (...args: any[]) => Promise<any>;
        paste: (...args: any[]) => Promise<any>;
        note: (...args: any[]) => Promise<any>;
        mark: (...args: any[]) => Promise<any>;
        check: (...args: any[]) => Promise<any>;
        node: (name: string, kind: string) => {
            name: string;
            kind: string;
            boot: () => Promise<any>;
            kill: () => Promise<any>;
            send: (payload: any, mode?: string) => Promise<any>;
            recv: () => Promise<any>;
            feed: (payload: any) => Promise<any>;
            flushing: () => Promise<any>;
            landing: () => Promise<any>;
            flush: () => Promise<any>;
            audit: () => Promise<any>;
            ask: (payload: any) => Promise<any>;
        };
        explore({ seed, turns }: {
            seed: number;
            turns?: number;
        }): Promise<Region>;
        done(): Promise<Report>;
        serve: (request: any[]) => Promise<any>;
        facts: () => import("@ai-ax/test-share").Facts;
        bucket: (store: string, id: string) => {
            get(key: string, options?: any): Promise<{
                key: any;
                size: any;
                etag: any;
                httpEtag: string;
                version: any;
                uploaded: Date;
                customMetadata: any;
                httpMetadata: any;
                body: ReadableStream<Uint8Array<ArrayBuffer>> | null;
                arrayBuffer: () => Promise<any>;
                text: () => Promise<string>;
                json: () => Promise<any>;
                blob: () => Promise<Blob>;
            } | null>;
            head(key: string): Promise<{
                key: any;
                size: any;
                etag: any;
                httpEtag: string;
                version: any;
                uploaded: Date;
                customMetadata: any;
                httpMetadata: any;
            } | null>;
            put(key: string, value: any, options?: any): Promise<{
                key: any;
                size: any;
                etag: any;
                httpEtag: string;
                version: any;
                uploaded: Date;
                customMetadata: any;
                httpMetadata: any;
            } | null>;
            delete(keys: string | string[]): Promise<void>;
            list(options?: any): Promise<{
                objects: {
                    key: any;
                    size: any;
                    etag: any;
                    httpEtag: string;
                    version: any;
                    uploaded: Date;
                    customMetadata: any;
                    httpMetadata: any;
                }[];
                truncated: boolean;
                delimitedPrefixes: never[];
            }>;
        };
        sums: (store: string) => Record<string, string>;
        hash: typeof hashOf;
        explain: (found: Step) => any[][];
        script: () => string;
        scope: () => any;
        pause: (...args: any[]) => any;
        within: <T>(name: string, job: () => T) => T;
        fire: (name: string) => number;
        tame: () => void;
    };
    extend(...others: {
        layer: () => Layer;
    }[]): /*elided*/ any;
    prepare(name: string, params: string[], build: (q: any, $: any) => any[]): /*elided*/ any;
};
export declare const service: (given: Given) => {
    world: any;
    sim: (options?: {
        title?: string;
        from?: string;
    }) => any;
};
export declare const database: (product: any, given?: any) => {
    world: any;
    sim: (options?: {
        title?: string;
        from?: string;
    }) => any;
};
export { hashOf };
export { shape } from './shape.ts';
export type { Fail, Form, Kind, Outcome, Region, Report, Step, World } from '@ai-ax/test-share';
