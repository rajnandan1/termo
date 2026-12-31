import type { Terminal } from '@xterm/xterm';
import type { Command } from './interfaces.js';
export declare class TerminalSession {
    readonly history: string[];
    readonly commands: Command[];
    private position;
    private draft;
    private active?;
    constructor(commands: readonly Command[]);
    get busy(): boolean;
    recall(direction: -1 | 1, current: string): string;
    private resetHistoryPosition;
    cancel(): void;
    run(line: string, terminal: Terminal): Promise<boolean>;
}
