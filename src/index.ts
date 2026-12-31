import type { InitOptions, Mode, Theme } from './interfaces.js';
import TerminalManager from './terminal.js';
import { playTone } from './sounds.js';
import { createWindow, setWindowMode } from './window.js';

export type { InitOptions, Command, Mode, Theme } from './interfaces.js';

export default class Termo {
    readonly options: InitOptions;
    state: 'initiated' | 'minimized' | 'open' | 'destroyed' = 'initiated';
    mode: Mode;
    container?: HTMLDivElement;
    terminalManager?: TerminalManager;
    private observer?: ResizeObserver;
    private previousFocus?: HTMLElement;
    private events?: AbortController;

    constructor(options: InitOptions = {}) {
        this.options = { title: 'Termo', theme: 'dark', ...options };
        this.mode = options.mount ? 'embedded' : 'floating';
    }

    create() {
        if (this.container) throw new Error('Terminal already created');
        const events = new AbortController();
        const host = createWindow(this.options, events.signal);
        const root = host.shadowRoot!;
        try {
            this.terminalManager = new TerminalManager(root, this.options);
        } catch (error) {
            events.abort();
            host.remove();
            throw error;
        }
        this.container = host;
        this.events = events;
        this.observer = new ResizeObserver(() => this.terminalManager?.resize());
        // The docked output snaps to whole rows, so observe the elements that set its available space.
        this.observer.observe(host);
        this.observer.observe(root.querySelector('.status')!);

        root.querySelector('.clear')!.addEventListener('click', () => {
            this.clear();
            this.focus();
        });
        root.querySelector('.dock')!.addEventListener('click', () => {
            if (this.mode === 'docked') this.setMode(this.options.mount ? 'embedded' : 'floating');
            else this.dock();
        });
        root.querySelector('.expand')?.addEventListener('click', () => {
            if (this.mode !== 'floating') this.float();
            else this.setMode('embedded');
        });
        root.querySelector('.close')?.addEventListener('click', () => this.hide());
        host.addEventListener('keydown', (event) => {
            if (event.key !== 'Escape' || event.isComposing) return;
            if (!this.options.mount) this.hide();
            else if (this.mode !== 'embedded') this.setMode('embedded');
            else return;
            event.stopPropagation();
        });
        this.state = 'minimized';
    }

    private get host() {
        if (!this.container) throw new Error('Terminal not created');
        return this.container;
    }

    private setMode(mode: Mode) {
        const host = this.host;
        this.mode = mode;
        setWindowMode(host, mode);
        this.terminalManager!.resize();
        this.focus();
    }

    dock() {
        this.setMode('docked');
    }
    float() {
        this.setMode('floating');
    }

    show(focus = true) {
        const host = this.host;
        if (host.hidden) {
            host.hidden = false;
            this.state = 'open';
            this.terminalManager!.resize();
            if (this.options.playSound) playTone(700);
        }
        if (focus) this.focus();
    }

    focus() {
        if (this.host.hidden) return;
        if (document.activeElement !== this.host && document.activeElement instanceof HTMLElement)
            this.previousFocus = document.activeElement;
        this.terminalManager!.focus();
    }

    hide() {
        const host = this.host;
        if (host.hidden) return;
        const focused = document.activeElement === host;
        host.hidden = true;
        this.state = 'minimized';
        if (focused) {
            (host.shadowRoot?.activeElement as HTMLElement | null)?.blur();
            this.previousFocus?.focus({ preventScroll: true });
        }
        if (this.options.playSound) playTone(340);
    }

    setTheme(theme: Theme) {
        this.host.dataset.theme = theme;
        this.options.theme = theme;
        this.terminalManager!.setTheme(theme);
    }

    clear() {
        if (!this.terminalManager) throw new Error('Terminal not created');
        this.terminalManager.clear();
    }

    run(line: string) {
        if (!this.terminalManager) throw new Error('Terminal not created');
        return this.terminalManager.run(line);
    }

    destroy() {
        if (!this.container) return;
        this.observer?.disconnect();
        this.events?.abort();
        if (document.activeElement === this.container) this.previousFocus?.focus({ preventScroll: true });
        this.terminalManager!.destroy();
        this.container.remove();
        this.container = undefined;
        this.terminalManager = undefined;
        this.observer = undefined;
        this.events = undefined;
        this.previousFocus = undefined;
        this.mode = this.options.mount ? 'embedded' : 'floating';
        this.state = 'destroyed';
    }
}
