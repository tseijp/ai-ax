import type { Facts } from '@ai-ax/hono-share';
export declare const isPage: ({ method, path, isUpgrade }: Facts) => boolean;
export declare const hookOf: ({ path, hooks }: Facts) => number;
