export declare const OPS: string[];
export declare const OP: Record<string, number>;
export declare const CLAUDE_URL = "https://api.anthropic.com/v1/messages";
export declare const MODEL = "claude-opus-5-5";
export declare const MAX_TOKENS = 64000;
export declare const MAX_TURNS = 8;
export declare const TIMEOUT = 10000;
export declare const BETAS = "mcp-client-2025-11-20,server-side-fallback-2026-07-01";
export declare const PRAGMA = "// ai-ax:";
export interface Op {
    type: string;
    [key: string]: any;
}
export interface Devices {
    key: string;
    api?: string;
    mint?: (path: string) => Promise<string>;
    read?: (path: string) => Promise<string | null>;
    write?: (text: string) => void;
    loader?: any;
    host?: any;
}
