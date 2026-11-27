import type { Region, World } from '@ai-ax/test-share';
export declare const space: (world: World, seed: number, turns: number) => Region;
export declare const regions: (world: World) => string[];
