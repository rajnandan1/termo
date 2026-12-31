import type { Terminal } from '@xterm/xterm';
import type { Command } from './interfaces.js';

// Keep quoted arguments together, including an explicit empty string.
export function parse(line: string): string[] {
    const words: string[] = [];
    let word = '';
    let quote = '';
    let started = false;
    for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (c === '\\' && /[\s"'\\]/.test(line[i + 1] ?? '')) {
            word += line[++i];
        } else if (quote) {
            if (c === quote) quote = '';
            else word += c;
        } else if (c === '"' || c === "'") {
            quote = c;
        } else if (/\s/.test(c)) {
            if (started) words.push(word);
            word = '';
            started = false;
            continue;
        } else {
            word += c;
        }
        started = true;
    }
    if (quote) throw new Error('Close the quote and try again.');
    if (started) words.push(word);
    return words;
}

function describe(commands: readonly Command[]) {
    const width = Math.max(...commands.map((c) => c.command.length));
    return commands.map((c) => '  ' + c.command.padEnd(width) + '  ' + c.description).join('\r\n');
}

export function clearOutput(term: Terminal) {
    term.write('\x1b[2J\x1b[H\x1b[3J');
}

export function commandList(custom: readonly Command[], history: string[]): Command[] {
    const commands = [...custom];
    const defaults: Command[] = [
        {
            command: 'help',
            description: 'List commands',
            action: (term) => term.write('\r\n' + describe(commands)),
        },
        {
            command: 'clear',
            description: 'Clear the screen',
            action: clearOutput,
        },
        {
            command: 'history',
            description: 'Show recent commands',
            action: (term) => term.write('\r\n' + history.map((line, i) => i + 1 + '  ' + line).join('\r\n')),
        },
    ];
    for (const cmd of defaults) {
        if (!commands.some((c) => c.command === cmd.command)) commands.push(cmd);
    }
    return commands;
}

export function complete(commands: readonly Command[], line: string) {
    const words = line.trimStart().split(/\s+/);
    const prefix = words.pop()!;
    for (const word of words) {
        commands = commands.find((c) => c.command === word)?.subCommands ?? [];
    }
    return commands.filter((c) => c.command.startsWith(prefix)).map((c) => [...words, c.command].join(' '));
}

export async function execute(commands: readonly Command[], line: string, term: Terminal, signal: AbortSignal) {
    const words = parse(line);
    for (let i = 0; i < words.length; i++) {
        const command = commands.find((c) => c.command === words[i]);
        if (!command)
            throw new Error('Unknown command: ' + words.slice(0, i + 1).join(' ') + '. Type help for the list.');
        if (!command.subCommands) return command.action(term, words.slice(i + 1), signal);
        commands = command.subCommands;
        if (i === words.length - 1) {
            term.write('\r\n' + words.join(' ') + ' <subcommand>\r\n' + describe(commands));
        }
    }
}
