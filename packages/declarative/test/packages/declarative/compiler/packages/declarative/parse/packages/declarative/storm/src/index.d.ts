import type { Facts, Region, Step, World } from '@ai-ax/test-share';
export declare const storm: (world: World, region: Region, at: number, facts: Facts) => Step[];
export declare const tail: (world: World, region: Region, facts: Facts) => Step[];
