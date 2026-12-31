import type { Terminal } from '@xterm/xterm';
import type { Command } from './interfaces.js';
import { commandList, execute } from './commands.js';

export class TerminalSession {
    readonly history: string[] = [];
    readonly commands: Command[];
    private position = 0;
    private draft = '';
    private active?: AbortController;

    constructor(commands: readonly Command[]) {
        this.commands = commandList(commands, this.history);
    }

    get busy() {
        return !!this.active;
    }

    recall(direction: -1 | 1, current: string) {
        if (this.position === this.history.length) this.draft = current;
        this.position = Math.max(0, Math.min(this.history.length, this.position + direction));
        return this.history[this.position] ?? this.draft;
    }

    private resetHistoryPosition() {
        this.position = this.history.length;
        this.draft = '';
    }

    cancel() {
        this.active?.abort();
        this.resetHistoryPosition();
    }

    async run(line: string, terminal: Terminal) {
        if (this.busy || !line.trim()) return false;
        const task = new AbortController();
        this.active = task;
        this.history.push(line);
        if (this.history.length > 100) this.history.shift();
        this.resetHistoryPosition();
        const cancelled = new Promise<void>((resolve) => {
            task.signal.addEventListener('abort', () => resolve(), { once: true });
        });
        try {
            await Promise.race([execute(this.commands, line, terminal, task.signal), cancelled]);
        } catch (error) {
            if (!task.signal.aborted)
                terminal.write('\r\nError: ' + (error instanceof Error ? error.message : String(error)));
        } finally {
            this.active = undefined;
        }
        return true;
    }
}
