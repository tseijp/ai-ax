import type { Code } from '@ai-ax/share';
import type { Chat } from '@ai-ax/client-ui-chat-share';
export interface Step {
    next: Partial<Chat>;
    codes: Code[];
}
export declare const NONE: Step;
export declare const step: (next: Partial<Chat>, ...codes: Code[]) => Step;
export declare const merge: (left: Step, right: Step) => Step;
export declare const clampOf: ([x, y]: number[], [left, top, width, height]: number[], [wide, tall]: number[]) => number[];
