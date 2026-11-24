export declare const AREA = "chat";
export declare const KEY = "chat";
export declare const MODELS: {
    id: string;
    label: string;
    desc: string;
}[];
export interface Event {
    type: string;
    [key: string]: any;
}
export interface Tool {
    server: string;
    name: string;
}
export interface Talk {
    role: string;
    text: string;
    tools: Tool[];
    isError?: boolean;
}
export interface Command {
    name: string;
    label: string;
    desc: string;
    kind?: string;
    prompt?: string;
    call?: string;
    hint?: number;
    isStarter?: boolean;
    [key: string]: any;
}
export interface Habit {
    name: string;
    part: number;
    after: string;
    count: number;
}
export interface Chat {
    isOpen: boolean;
    isBusy: boolean;
    isVoice: boolean;
    isListening: boolean;
    talk: Talk[];
    draft: string;
    model: string;
    deck: Command[];
    list: Command[] | null;
    pick: number;
    place: number[];
    id: string;
    seq: number;
    mark: number;
    spoken: number;
    chats: any[];
    habits: Habit[];
    last: string;
    store: Record<string, string>;
}
export declare const EMPTY: Chat;
export declare const chatOf: (snap: Record<string, any>) => Chat;
export declare const candsOf: ({ draft, list, deck }: Chat) => Command[];
export declare const commandOf: (chat: Chat, name: string) => Command | undefined;
export declare const pickOf: (chat: Chat) => number;
export declare const startersOf: ({ deck, chats }: Chat, skip: string[], max: number) => Command[];
export declare const hintsOf: ({ deck, talk, isBusy }: Chat) => Command[];
export declare const stateOf: ({ isListening, isBusy, draft }: Chat) => "busy" | "listen" | "mic" | "send";
