import type { Event, Input, Snap, State } from '@ai-ax/client-db-share';
export declare const createState: ({ doc, id, send }: Input) => {
    patch: (next: Partial<State>) => void;
    snap: () => Snap;
    send(op: Event, key: string | null, value: any): void;
    subscribe(listener: () => void): () => undefined;
    idle: () => Promise<any>;
    sent: () => object[];
};
