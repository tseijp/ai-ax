import { types } from '@ai-ax/client-ui-plan-compiler-plan';
import type { Event } from '@ai-ax/client-ui-plan-share';
export { types };
export declare const compile: (event: Event, snap: Record<string, any>) => Uint8Array;
