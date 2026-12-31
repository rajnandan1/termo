import type { ITerminalOptions, Terminal } from '@xterm/xterm';
export type Theme = 'dark' | 'light';
export type Mode = 'floating' | 'docked' | 'embedded';
export interface InitOptions {
    title?: string;
    welcomeMessage?: string;
    prompt?: string;
    theme?: Theme;
    fontFamily?: string;
    playSound?: boolean;
    commands?: readonly Command[];
    terminalOptions?: ITerminalOptions;
    /** Place the terminal inside this element instead of a floating window. */
    mount?: HTMLElement;
}
type Action = (terminal: Terminal, args: string[], signal: AbortSignal) => void | Promise<void>;
export type Command = {
    command: string;
    description: string;
} & ({
    action: Action;
    subCommands?: never;
} | {
    subCommands: readonly Command[];
    action?: Action;
});
export {};
