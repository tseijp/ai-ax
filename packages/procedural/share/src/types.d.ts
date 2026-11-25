export type Json = number | string | boolean | null | Json[] | {
    [k: string]: Json;
};
export type Value = Json | Uint8Array | Value[] | {
    [k: string]: Value;
};
export type Code = [op: number, p1: number, p2: number, p3: number, p4: any, p5: number];
export interface Param {
    $: string;
}
export declare const BINDING = "v1";
export declare const ALIAS = "main";
export declare const MCP_PATH = "/api/mcp";
export declare const LLM_PATH = "/api/llm";
export declare const STORAGE_PATH = "/api/storage";
export declare const TRASH = ".trash";
export declare const HIDDEN = ".ax";
export declare const TREE = "tree";
