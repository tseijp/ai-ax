import { types } from '@ai-ax/server-db-compiler-parse';
import type { Op, Stat } from '@ai-ax/server-db-share';
export { types };
export declare const compile: (op: Op, stat: Stat) => Uint8Array;
