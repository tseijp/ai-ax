import { types } from '@ai-ax/client-db-compiler-plan';
import type { Event, Snap } from '@ai-ax/client-db-share';
export { types };
export declare const compile: (event: Event, snap: Snap) => Uint8Array;
