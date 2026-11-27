export declare const isBinary: (text: string) => boolean;
export declare const shown: (text: string, max: number, isRaw: boolean) => {
    content: string;
    truncated: boolean;
};
export declare const spliced: (text: string, old: string, next: string) => {
    count: number;
    text: string;
    diff: string;
};
export declare const matchesOf: (path: string, text: string, regex: RegExp, room: number) => string[];
export declare const regexOf: (pattern: string) => Promise<RegExp | null>;
