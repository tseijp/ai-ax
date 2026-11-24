import type { Vec2 } from './utils';
export declare const getDevice: (lock?: boolean) => "mouse" | "pointer" | "touch";
export declare const getClientVec2: (e: any, device: unknown, out: Vec2) => Vec2;
export declare const EVENT_FOR_DRAG: {
    touch: {
        start: string;
        move: string;
        end: string;
        up: string;
    };
    pointer: {
        start: string;
        move: string;
        end: string;
        up: string;
    };
    mouse: {
        start: string;
        move: string;
        end: string;
        up: string;
    };
};
export declare const dragEvent: <El extends Element = Element>(onDrag?: () => void, canStart?: (event: Event) => boolean) => any;
export type DragState = ReturnType<typeof dragEvent>;
