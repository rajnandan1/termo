import type { InitOptions, Mode, Theme } from './interfaces.js';
import TerminalManager from './terminal.js';
export type { InitOptions, Command, Mode, Theme } from './interfaces.js';
export default class Termo {
    readonly options: InitOptions;
    state: 'initiated' | 'minimized' | 'open' | 'destroyed';
    mode: Mode;
    container?: HTMLDivElement;
    terminalManager?: TerminalManager;
    private observer?;
    private previousFocus?;
    private events?;
    constructor(options?: InitOptions);
    create(): void;
    private get host();
    private setMode;
    dock(): void;
    float(): void;
    show(focus?: boolean): void;
    focus(): void;
    hide(): void;
    setTheme(theme: Theme): void;
    clear(): void;
    run(line: string): Promise<boolean>;
    destroy(): void;
}
