import type { Event, Input } from '@ai-ax/client-db-share';
export declare const createWire: (send: Input['send']) => {
    send(op: Event): Promise<any>;
    open: () => Event[];
    idle: () => Promise<any>;
    sent: () => object[];
};
