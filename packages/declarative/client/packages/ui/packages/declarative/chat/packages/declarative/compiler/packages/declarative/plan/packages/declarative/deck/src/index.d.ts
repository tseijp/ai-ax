import type { Chat, Event } from '@ai-ax/client-ui-chat-share';
import type { Step } from '@ai-ax/client-ui-chat-compiler-plan-share';
export declare const deck: {
    command: ({ name, now }: Event, chat: Chat) => Step;
    chats: ({ result }: Event) => Step;
    habits: ({ result, now }: Event, chat: Chat) => Step;
    restored: ({ result }: Event) => Step;
    kept: (_: Event, chat: Chat) => Step;
};
