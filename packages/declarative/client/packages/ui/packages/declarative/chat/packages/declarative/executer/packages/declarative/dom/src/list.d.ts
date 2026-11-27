import { MODELS } from '@ai-ax/client-ui-chat-share';
import type { ReactNode } from 'react';
import type { Command, Talk as Turn } from '@ai-ax/client-ui-chat-share';
type Props = Record<string, any>;
type Each<T> = {
    children: (item: T, isPicked: boolean) => ReactNode;
};
export declare const Talk: ({ children }: {
    children: (turn: Turn, at: number) => ReactNode;
}) => import("react").JSX.Element;
export declare const Starters: ({ max, skip, ...rest }: Props & Each<Command>) => import("react").JSX.Element;
export declare const Hints: (props: Props & Each<Command>) => import("react").JSX.Element;
export declare const Palette: (props: Props & Each<Command>) => import("react").JSX.Element;
export declare const Model: (props: Props) => import("react").JSX.Element;
export declare const Models: ({ item, children, ...rest }: Props & Each<(typeof MODELS)[number]>) => import("react").JSX.Element;
export {};
