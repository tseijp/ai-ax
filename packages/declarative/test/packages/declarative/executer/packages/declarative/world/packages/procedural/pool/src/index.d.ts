import type { Form, Outcome, Step } from '@ai-ax/test-share';
type Pool = Record<string, any[]>;
export interface Alarm {
    at: number;
    steps: Step[];
}
export declare const pooled: (pool: Pool | undefined, payload: any, outcome: Outcome) => Pool;
export declare const admitted: (forms: Form[] | undefined, cases: {
    form: string;
}[], outcomes: Outcome[]) => Form[];
export declare const dueOf: (alarms: Map<string, Alarm>, now: number, end: number) => {
    at: number;
    name: string;
} | null;
export {};
