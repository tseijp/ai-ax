export declare const EVENT_FOR_DROP: {
    start: string;
    move: string;
    leave: string;
    end: string;
};
export declare const dropEvent: <El extends Element = Element>(onDrop?: () => void, canStart?: (event: DragEvent) => boolean) => any;
export type DropState = ReturnType<typeof dropEvent>;
