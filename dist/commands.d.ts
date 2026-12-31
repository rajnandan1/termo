import type { Terminal } from '@xterm/xterm';
import type { Command } from './interfaces.js';
export declare function parse(line: string): string[];
export declare function clearOutput(term: Terminal): void;
export declare function commandList(custom: readonly Command[], history: string[]): Command[];
export declare function complete(commands: readonly Command[], line: string): string[];
export declare function execute(commands: readonly Command[], line: string, term: Terminal, signal: AbortSignal): Promise<void>;
