import type { Config } from '@ai-ax/hono-share';
export declare const createExecuter: (config: Config, tools: () => {
    name: string;
    description: string;
    input: any;
}[]) => {
    sub: (c: any) => Promise<string>;
    run(bytes: Uint8Array, c: any, next: () => Promise<void>): Promise<any>;
    trace: () => any[][];
};
