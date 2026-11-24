import type { Code } from '@ai-ax/share';
import type { Event, Snap } from '@ai-ax/client-db-share';
export declare const plan: (event: Event | null, snap: Snap) => Code[];
export declare const types: string[];
