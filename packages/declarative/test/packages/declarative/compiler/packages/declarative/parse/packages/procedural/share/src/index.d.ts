import type { Facts, Form, Region, World } from '@ai-ax/test-share';
export interface Env {
    seed: number;
    at: number;
    text: string;
    rows: number;
}
type Pool = Record<string, any[]>;
export declare const sampleOf: (kind: string, field: string, env: Env, pool: Pool, words: string[]) => any;
export declare const inputOf: (form: Form, env: Env, pool: Pool) => Record<string, any>;
export declare const casesOf: (forms: Form[]) => {
    form: string;
    input: any;
}[];
export declare const formsOf: (world: World, facts: Facts, kind: string) => Form[];
export declare const kindOf: (region: Region, node: string) => string;
export declare const ownerOf: (world: World, region: Region, node: string) => string;
export declare const payloadOf: (world: World, region: Region, facts: Facts, kind: string, at: number, want?: string) => {
    form: string;
    input: any;
} | null;
export {};
