import type { InitOptions, Mode } from './interfaces.js';
import styles from './stylesheet.js';

const icons = {
    logo: 'M4 5l7 7-7 7M13 19h7',
    clear: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
    dock: 'M3 4h18v16H3zM3 14h18',
    float: 'M3 6V4h2m4 0h2M3 10v2m0 4v2h2m4 0h2M15 4h2v2M9 10h12v10H9z',
    embed: 'M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6',
    expand: 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
    close: 'M6 6l12 12M6 18L18 6',
    enter: 'M20 5v10H4m6-6-6 6 6 6',
    stop: 'M6 6h12v12H6z',
};

function icon(name: keyof typeof icons) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
}

function button(name: keyof typeof icons, label: string) {
    return `<button type="button" class="${name}" aria-label="${label}" title="${label}">${icon(name)}</button>`;
}

export function createWindow(options: InitOptions, signal: AbortSignal) {
    const host = document.createElement('div');
    host.className = 'termo-container';
    host.hidden = true;
    host.setAttribute('role', 'region');
    host.setAttribute('aria-label', options.title ?? 'Termo');
    host.setAttribute('mode', options.mount ? 'embedded' : 'floating');
    host.dataset.theme = options.theme;
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `
            <section class="window">
                <header>
                    ${icon('logo')}<span class="title"></span>
                    ${button('clear', 'Clear output')}
                    ${button('dock', 'Dock terminal')}
                    ${options.mount ? button('expand', 'Float terminal') : button('close', 'Hide terminal')}
                </header>
                <div class="output"></div>
                <div class="status" role="status"></div>
                <form autocomplete="off">
                    <label>
                        <span class="prompt"></span>
                        <input type="text" aria-label="Command" placeholder="Type a command…" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="go">
                    </label>
                    <button class="send" type="submit" title="Run command" aria-label="Run command">${icon('enter')}</button>
                    ${button('stop', 'Cancel command')}
                </form>
            </section>`;
    const style = document.createElement('style');
    style.textContent = styles;
    root.prepend(style);
    root.querySelector('.title')!.textContent = options.title ?? 'Termo';
    (options.mount ?? document.body).append(host);

    function move(x: number, y: number) {
        host.style.left = Math.max(0, Math.min(x, window.innerWidth - host.offsetWidth)) + 'px';
        host.style.top = Math.max(0, Math.min(y, window.innerHeight - host.offsetHeight)) + 'px';
    }

    const header = root.querySelector('header')!;
    let dx = 0,
        dy = 0;
    header.onpointerdown = (event) => {
        if (
            host.getAttribute('mode') !== 'floating' ||
            event.button !== 0 ||
            (event.target as Element).closest('button')
        )
            return;
        event.preventDefault();
        root.querySelector('input')!.focus({ preventScroll: true });
        dx = event.clientX - host.offsetLeft;
        dy = event.clientY - host.offsetTop;
        header.setPointerCapture(event.pointerId);
    };
    header.onpointermove = (event) => {
        if (header.hasPointerCapture(event.pointerId)) move(event.clientX - dx, event.clientY - dy);
    };

    window.addEventListener(
        'resize',
        () => {
            if (!host.style.left) return;
            if (host.hidden) host.style.left = host.style.top = '';
            else move(host.offsetLeft, host.offsetTop);
        },
        { signal },
    );
    return host;
}

export function setWindowMode(host: HTMLDivElement, mode: Mode) {
    host.style.left = host.style.top = '';
    host.setAttribute('mode', mode);
    const update = (selector: string, name: keyof typeof icons, label: string) => {
        const control = host.shadowRoot!.querySelector<HTMLButtonElement>(selector);
        if (!control) return;
        control.innerHTML = icon(name);
        control.setAttribute('aria-label', label);
        control.title = label;
    };
    if (mode === 'docked')
        update('.dock', host.shadowRoot!.querySelector('.expand') ? 'embed' : 'float', 'Undock terminal');
    else update('.dock', 'dock', 'Dock terminal');
    if (mode !== 'floating') update('.expand', 'expand', 'Float terminal');
    else update('.expand', 'embed', 'Return to page');
}
