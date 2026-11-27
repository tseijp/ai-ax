import type { Talk } from '@ai-ax/client-ui-chat-share';
interface Turn {
    role: string;
    content: string;
}
export declare const asked: (talk: Talk[], text: string) => Talk[];
export declare const turnsOf: (talk: Talk[]) => Turn[];
export declare const replyOf: (items: Talk[]) => {
    reply: string;
    tools: string[];
};
export declare const textOf: (items: Talk[]) => string;
export declare const caption: (text: string) => string;
export {};
