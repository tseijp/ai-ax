import { space } from '@ai-ax/test-compiler-parse-space';
import { grow, learning, story } from '@ai-ax/test-compiler-parse-story';
import { storm, tail } from '@ai-ax/test-compiler-parse-storm';
import type { Facts, Step, World } from '@ai-ax/test-share';
export declare const nodeOf: (world: World, facts: Facts, node: string, given?: string) => Record<string, any>;
export declare const kinds: string[];
export declare const parse: ([kind, ...args]: Step, world: World, facts: Facts) => Record<string, any>;
export { grow, learning, space, storm, story, tail };
