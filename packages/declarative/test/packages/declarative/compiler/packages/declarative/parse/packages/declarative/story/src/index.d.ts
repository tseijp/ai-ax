import type { Facts, Region, Step, World } from '@ai-ax/test-share';
export declare const grow: (world: World, region: Region, facts: Facts, round: number) => Step[];
export declare const learning: (world: World, region: Region, facts: Facts) => Step[];
export declare const story: (world: World, region: Region, at: number, facts: Facts) => Step[];
