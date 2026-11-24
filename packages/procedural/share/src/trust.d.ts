export declare const TRUST = "x-ai-ax-trust";
export declare const trustOf: (secret: string) => Promise<string>;
export declare const configure: <T extends {
    settings: Record<string, any>;
}>(ai: T, config?: Record<string, any>) => T;
