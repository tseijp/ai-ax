export interface Turn {
    blocks: any[];
    stop: string;
    text: string;
    tools: string[];
    usage: number[];
}
export declare const cut: (buffer: string) => [events: any[], rest: string];
export declare const START: Turn;
export declare const usageOf: ([input, cached, output]: number[], stop: string) => string;
export declare const apply: (turn: Turn, event: any) => Turn;
