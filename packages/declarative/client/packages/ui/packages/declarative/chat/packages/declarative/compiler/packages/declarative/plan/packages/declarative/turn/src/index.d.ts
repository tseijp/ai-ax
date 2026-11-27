import type { Chat, Event } from '@ai-ax/client-ui-chat-share';
import type { Step } from '@ai-ax/client-ui-chat-compiler-plan-share';
export declare const turn: {
    send: ({ text }: Event, chat: Chat, path: string) => Step;
    stream: ({ items, isDone }: Event, chat: Chat) => Step;
};
