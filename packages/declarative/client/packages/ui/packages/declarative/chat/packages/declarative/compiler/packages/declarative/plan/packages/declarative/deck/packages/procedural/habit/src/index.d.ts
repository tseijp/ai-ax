import type { Command, Habit } from '@ai-ax/client-ui-chat-share';
export declare const partOf: (now: number) => number;
export declare const noted: (habits: Habit[], name: string, part: number, after: string) => Habit[];
export declare const ordered: (deck: Command[], habits: Habit[], part: number, last: string) => Command[];
