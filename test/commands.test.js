import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, complete } from '../.cache/tests/commands.js';
import { TerminalSession } from '../.cache/tests/session.js';

function screen() {
    return {
        output: '',
        write(text) {
            this.output += text;
        },
    };
}

test('quoted words, escapes, tabs and repeated spaces', () => {
    assert.deepEqual(parse('  hello  "Ada Lovelace"  \'x y\'\t""  '), ['hello', 'Ada Lovelace', 'x y', '']);
    assert.deepEqual(parse('echo a\\ b "c\\"d" C:\\temp'), ['echo', 'a b', 'c"d', 'C:\\temp']);
    assert.throws(() => parse('hello "Ada'), /quote/);
});

test('two sessions can reuse the same commands without duplicate or stale help', async () => {
    const commands = Object.freeze([{ command: 'custom', description: 'mine', action() {} }]);
    const prior = new TerminalSession(commands);
    const next = new TerminalSession(commands);
    const term = screen();
    await prior.run('custom', term);
    await next.run('help', term);
    assert.match(term.output, /custom +mine/);
    assert.equal(term.output.match(/List commands/g).length, 1);
    assert.deepEqual(next.history, ['help']);
    assert.equal(commands.length, 1);
});

test('user commands can override built-ins', async () => {
    const session = new TerminalSession([
        { command: 'clear', description: 'custom', action: (t) => t.write('custom') },
    ]);
    const term = screen();
    await session.run('clear', term);
    assert.equal(term.output, 'custom');
    assert.deepEqual(complete(session.commands, 'cl'), ['clear']);
});

test('completion and actions use the same nested commands', async () => {
    const term = screen();
    const session = new TerminalSession([
        {
            command: 'theme',
            subCommands: [
                {
                    command: 'set',
                    subCommands: [
                        { command: 'dark', description: 'Night mode', action: (t, args) => t.write(args.join(',')) },
                    ],
                },
            ],
        },
    ]);
    assert.deepEqual(complete(session.commands, 'theme  set d'), ['theme set dark']);
    assert.deepEqual(complete(session.commands, 'bad set d'), []);
    await session.run('theme set', term);
    assert.match(term.output, /dark +Night mode/);
    await session.run('theme  set  dark "Ada L" now', term);
    assert.match(term.output, /Ada L,now$/);
});

test('only one command can run until the subcommand finishes', async () => {
    let finish;
    const session = new TerminalSession([
        {
            command: 'get',
            subCommands: [{ command: 'report', action: () => new Promise((resolve) => (finish = resolve)) }],
        },
    ]);
    const term = screen();
    const active = session.run('get report', term);
    assert.equal(await session.run('help', term), false);
    assert.deepEqual(session.history, ['get report']);
    finish();
    assert.equal(await active, true);
    assert.equal(await session.run('help', term), true);
});

test('cancellation releases an unfinished command and sends an abort signal', async () => {
    let signal;
    const session = new TerminalSession([
        {
            command: 'slow',
            action: (_, __, s) => {
                signal = s;
                return new Promise(() => {});
            },
        },
    ]);
    const term = screen();
    const active = session.run('slow', term);
    session.cancel();
    assert.ok(signal.aborted);
    await active;
    assert.equal(await session.run('help', term), true);
});

test('a rejection, invalid input or unknown command leaves the next line usable', async () => {
    const session = new TerminalSession([
        {
            command: 'fail',
            action: async () => {
                throw Error('offline');
            },
        },
    ]);
    const term = screen();
    for (const line of ['fail', '"oops', 'unknown', 'help']) await session.run(line, term);
    assert.match(term.output, /offline/);
    assert.match(term.output, /Close the quote/);
    assert.match(term.output, /Unknown command/);
    assert.match(term.output, /List commands/);
    assert.equal(await session.run('   ', term), false);
});

test('history is bounded and down restores a draft', async () => {
    const session = new TerminalSession([{ command: 'echo', action() {} }]);
    const term = screen();
    for (let i = 0; i < 105; i++) await session.run('echo ' + i, term);
    assert.equal(session.history.length, 100);
    assert.equal(session.history[0], 'echo 5');
    assert.equal(session.recall(-1, 'unfinished'), 'echo 104');
    assert.equal(session.recall(1, 'echo 104'), 'unfinished');
});
