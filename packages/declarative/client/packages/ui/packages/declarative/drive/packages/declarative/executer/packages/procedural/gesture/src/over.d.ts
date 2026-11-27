export type Skip = (el: Element, drop: string) => boolean;
export declare const createOver: () => {
    begin(zone: string, skip: Skip): void;
    move(x: number, y: number): void;
    read: () => string | null;
    end(): void;
};
