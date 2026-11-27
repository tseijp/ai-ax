import { types } from '@ai-ax/server-db-compiler-parse';
import type { Op } from '@ai-ax/server-db-share';
export { types };
export declare const prepared: Record<string, Uint8Array>;
export declare const compile: (op: Op) => Uint8Array;
