import type { Code } from '@ai-ax/share';
import type { Event } from '@ai-ax/client-ui-drive-share';
import type { Snap } from '@ai-ax/client-ui-drive-compiler-plan-share';
export declare const plan: (event: Event | null, snap: Snap) => Code[];
export declare const types: string[];
