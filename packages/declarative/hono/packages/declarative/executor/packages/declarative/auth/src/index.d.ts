import type { Config } from '@ai-ax/hono-share';
export declare const createAuth: (config: Config) => {
    sub: (c: any) => Promise<string>;
    owner: (c: any, who: string, path: string) => Promise<string>;
    init: (c: any) => Promise<void>;
    key: (c: any) => Promise<string>;
    guard(c: any, isPage: boolean): Promise<any>;
    mint(c: any, who: string, path: string): Promise<string>;
    grant(c: any): Promise<{
        sub: string;
        path: string;
    }>;
};
