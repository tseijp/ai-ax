import type { Config, Facts } from '@ai-ax/hono-share';
export declare const hono: (ai: any, extra?: Config) => import("hono").MiddlewareHandler<any, string, {}, Response>;
export declare const userSub: (c: any, ai: any) => Promise<string>;
export { configure } from '@ai-ax/share';
export declare const plan: (facts: Facts) => any[][];
export declare const listing: () => Record<string, any[][]>;
export type { Config, Facts, Hook, Tools } from '@ai-ax/hono-share';
