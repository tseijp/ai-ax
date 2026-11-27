import type { Code } from '@ai-ax/share';
import type { Event, Snap } from '@ai-ax/client-db-share';
export declare const committed: (snap: Snap) => Code[];
export declare const write: Record<string, (event: Event, snap: Snap) => Code[]>;
