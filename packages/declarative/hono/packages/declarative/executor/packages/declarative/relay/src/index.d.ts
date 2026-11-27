import type { Config } from '@ai-ax/hono-share';
export declare const createRelay: (config: Config) => {
    call: (c: any, room: string, key: string, name: string, input: any) => Promise<any>;
    alias(c: any): string | null;
    party(c: any, room: string): Promise<any>;
    mcp(c: any, room: string, key: string, tools: {
        name: string;
        description: string;
        input: any;
    }[]): Promise<Response | undefined>;
};
