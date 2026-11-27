import { types } from '@ai-ax/hono-compiler-parse';
import type { Facts } from '@ai-ax/hono-share';
export { types };
export declare const prepared: Record<string, Uint8Array>;
export declare const compile: (facts: Facts) => Uint8Array;
