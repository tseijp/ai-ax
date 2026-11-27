export declare const TRACKS = 12;
export declare const spanOf: (span: number | undefined, count: number) => number;
export declare const flow: (spans: number[]) => {
    start: number;
    span: number;
    line: number;
}[];
export declare const fitOf: (span: number, cols: number) => number;
export declare const widthOf: (cols: number) => number;
