import { Terminal } from '@xterm/xterm';
import type { InitOptions, Theme } from './interfaces.js';
export default class TerminalManager {
    private readonly options;
    readonly terminal: Terminal;
    private readonly session;
    private readonly fit;
    private readonly input;
    private readonly output;
    private readonly status;
    private disposed;
    constructor(root: ShadowRoot, options: InitOptions);
    private onKey;
    private cancel;
    run(line: string): Promise<boolean>;
    clear(): void;
    focus(): void;
    resize(): void;
    setTheme(theme: Theme): void;
    destroy(): void;
}
