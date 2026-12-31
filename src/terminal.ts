import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { WebLinksAddon } from '@xterm/addon-web-links';
import type { InitOptions, Theme } from './interfaces.js';
import { clearOutput, complete } from './commands.js';
import { TerminalSession } from './session.js';
import { playTone } from './sounds.js';

const colors = {
    dark: { background: '#191a1e', foreground: '#ececef', green: '#7de6ba', yellow: '#ff8759' },
    light: { background: '#ffffff', foreground: '#24262a', green: '#007452', yellow: '#bb3b0c' },
};

export default class TerminalManager {
    readonly terminal: Terminal;
    private readonly session: TerminalSession;
    private readonly fit = new FitAddon();
    private readonly input: HTMLInputElement;
    private readonly output: HTMLElement;
    private readonly status: HTMLElement;
    private disposed = false;

    constructor(
        root: ShadowRoot,
        private readonly options: InitOptions,
    ) {
        this.session = new TerminalSession(options.commands ?? []);
        this.input = root.querySelector('input')!;
        this.output = root.querySelector('.output')!;
        this.status = root.querySelector('.status')!;
        root.querySelector('.prompt')!.textContent = options.prompt ?? '$';
        this.terminal = new Terminal({
            fontFamily: options.fontFamily ?? 'ui-monospace, "SFMono-Regular", Consolas, "Liberation Mono", monospace',
            fontSize: 14,
            lineHeight: 1.35,
            convertEol: true,
            ...options.terminalOptions,
            disableStdin: true,
            cursorInactiveStyle: 'none',
        });
        this.setTheme(options.theme ?? 'dark');
        this.terminal.loadAddon(this.fit);
        this.terminal.loadAddon(new WebLinksAddon());
        this.terminal.open(this.output);
        this.terminal.textarea!.tabIndex = -1;
        this.terminal.textarea!.setAttribute('aria-hidden', 'true');
        this.terminal.write('\x1b[?25l');
        this.input.style.fontFamily = this.terminal.options.fontFamily!;
        this.input.style.fontSize = this.terminal.options.fontSize + 'px';
        const welcome = options.welcomeMessage ?? 'Welcome to Termo. Type help to list commands.';
        if (welcome) this.terminal.writeln(welcome);

        this.output.addEventListener('click', () => {
            if (!this.terminal.hasSelection()) this.focus();
        });
        root.querySelector('form')!.addEventListener('submit', (event) => {
            event.preventDefault();
            if (this.session.busy) return;
            const line = this.input.value;
            this.input.value = '';
            this.focus();
            void this.run(line);
        });
        this.input.addEventListener('keydown', (event) => this.onKey(event));
        this.input.addEventListener('input', () => {
            if (!this.session.busy) this.status.textContent = '';
        });
        root.querySelector('.stop')!.addEventListener('click', () => this.cancel());
    }

    private onKey(event: KeyboardEvent) {
        if (event.isComposing || event.metaKey || event.altKey || event.shiftKey) return;
        const input = this.input;
        if (event.ctrlKey) {
            if (event.key === 'c' && input.selectionStart === input.selectionEnd) this.cancel();
            else if (event.key === 'l') this.clear();
            else if (event.key === 'u') {
                input.value = '';
                if (!this.session.busy) this.status.textContent = '';
            } else return;
        } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
            input.value = this.session.recall(event.key === 'ArrowUp' ? -1 : 1, input.value);
            input.setSelectionRange(input.value.length, input.value.length);
            if (!this.session.busy) this.status.textContent = '';
        } else if (event.key === 'Tab' && input.value && !this.session.busy) {
            const choices = complete(this.session.commands, input.value);
            if (!choices.length) return;
            if (choices.length === 1) {
                input.value = choices[0] + ' ';
                this.status.textContent = '';
            } else {
                const matches = choices.join('   ');
                if (this.status.textContent === matches) return;
                this.status.textContent = matches;
            }
        } else return;
        event.preventDefault();
    }

    private cancel() {
        if (!this.session.busy) this.input.value = '';
        this.session.cancel();
        this.status.textContent = '';
        this.terminal.write(this.session.busy ? ' ^C' : '^C\r\n');
        this.focus();
    }

    async run(line: string): Promise<boolean> {
        if (this.disposed || this.session.busy || !line.trim()) return false;
        const term = this.terminal;
        const value = line.trim();
        term.scrollToBottom();
        term.write('\x1b[33m' + (this.options.prompt ?? '$') + '\x1b[0m ' + value);
        if (this.options.playSound) playTone(540);
        this.status.textContent = 'Running ' + value.split(/\s+/)[0] + '…';
        this.input.form!.setAttribute('aria-busy', 'true');
        try {
            return await this.session.run(value, term);
        } finally {
            if (!this.disposed) {
                term.write('\x1b[0m\r\n');
                this.input.form!.removeAttribute('aria-busy');
                this.status.textContent = '';
            }
        }
    }

    clear() {
        clearOutput(this.terminal);
    }

    focus() {
        this.input.focus({ preventScroll: true });
    }

    resize() {
        if (this.disposed) return;
        const panel = this.output.parentElement!;
        panel.classList.add('fitting');
        try {
            if (this.output.clientWidth && this.output.clientHeight) this.fit.fit();
        } finally {
            panel.classList.remove('fitting');
        }
    }

    setTheme(theme: Theme) {
        const palette = { ...colors[theme], ...this.options.terminalOptions?.theme };
        this.terminal.options.theme = palette;
        this.output.style.backgroundColor = palette.background;
    }

    destroy() {
        this.disposed = true;
        this.session.cancel();
        this.terminal.dispose();
    }
}
