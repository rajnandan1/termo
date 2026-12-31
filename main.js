const select = (selector) => document.querySelector(selector);
const notice = select('#notice');
let timer;
function notify(message) {
    notice.textContent = message;
    clearTimeout(timer);
    timer = setTimeout(() => (notice.textContent = ''), 2300);
}

function celebrate() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = demo.container.getBoundingClientRect();
    for (let i = 0; i < 85; i++) {
        const bit = document.createElement('span');
        Object.assign(bit.style, {
            position: 'fixed',
            zIndex: 2147483647,
            pointerEvents: 'none',
            left: box.left + box.width / 2 + 'px',
            top: box.top + box.height / 2 + 'px',
            width: '7px',
            height: '11px',
            background: ['#fc6137', '#ffbd37', '#5899fc', '#4ccfa0', '#ce7af2'][i % 5],
        });
        document.body.append(bit);
        const x = Math.random() * 800 - 400;
        const height = 140 + Math.random() * 320;
        const path = Array.from({ length: 21 }, (_, step) => {
            const t = step / 20;
            return {
                transform:
                    'translate(' +
                    x * t +
                    'px,' +
                    (1000 * t * t - 2 * height * t) +
                    'px) rotate(' +
                    (i + t * 900) +
                    'deg)',
                opacity: Math.min(1, 4 * (1 - t)),
            };
        });
        bit.animate(path, 1400 + Math.random() * 500).onfinish = () => bit.remove();
    }
}

function theme(name, term) {
    if (!['light', 'dark'].includes(name)) throw new Error('Use theme light or theme dark.');
    demo.setTheme(name);
    select('#switch').textContent = name === 'dark' ? 'theme light' : 'theme dark';
    term.write('\r\nTerminal theme: ' + name);
}

const compact = select('#demo').clientWidth < 580;
const greeting = 'Welcome to Termo \x1b[32mv1.0.0\x1b[0m';
const hint = 'Type \x1b[33mhelp\x1b[0m to list commands.';
const tabHint = 'Press \x1b[33mTab\x1b[0m to autocomplete.';
// Paint whole cells so the pixel character has no gaps between rows.
const welcomeMessage = compact
    ? [greeting, '', hint, tabHint]
    : [
          '',
          '    ████████',
          '   ██  ██  ██      ' + greeting,
          ' ██████████████    ' + hint,
          '   ██████████      ' + tabHint,
          '    ██    ██',
      ].map((line) => line.replace(/█+/g, (cells) => '\x1b[43m' + ' '.repeat(cells.length) + '\x1b[0m'));

const demo = new termo({
    mount: select('#demo'),
    title: 'Playground',
    prompt: '❯',
    terminalOptions: { fontSize: compact ? 13 : 14, lineHeight: 1.15 },
    welcomeMessage: welcomeMessage.join('\r\n'),
    commands: [
        {
            command: 'hello',
            description: 'Say hello',
            action: (term, args) => term.write('\r\nHello, ' + (args.join(' ') || 'world') + '!'),
        },
        {
            command: 'theme',
            description: 'Change colors',
            subCommands: [
                ...['light', 'dark'].map((name) => ({
                    command: name,
                    description: 'Use the ' + name + ' theme',
                    action: (term) => theme(name, term),
                })),
                { command: 'set', description: 'Choose light or dark', action: (term, args) => theme(args[0], term) },
                { command: 'list', description: 'List themes', action: (term) => term.write('\r\nlight  dark') },
            ],
        },
        {
            command: 'confetti',
            description: 'Celebrate',
            action: (term) => {
                celebrate();
                term.write('\r\nHurrah!');
            },
        },
        {
            command: 'wait',
            description: 'Cancel with Ctrl+C',
            action: (term, _, signal) => {
                term.write('\r\nWait 5 seconds or press Ctrl+C.');
                return new Promise((resolve) => {
                    const timeout = setTimeout(() => {
                        term.write('\r\nDone.');
                        resolve();
                    }, 5000);
                    signal.addEventListener(
                        'abort',
                        () => {
                            clearTimeout(timeout);
                            resolve();
                        },
                        { once: true },
                    );
                });
            },
        },
    ],
});
demo.create();
demo.show(false);

const playground = demo.container.shadowRoot;
for (const item of playground.querySelectorAll('input, .prompt, .status')) item.style.fontFamily = 'inherit';
// Keep the demo usable while the font downloads. xterm measures cells when its font changes.
document.fonts.ready.then(() => {
    demo.terminalManager.terminal.options.fontFamily = getComputedStyle(document.body).fontFamily;
    demo.terminalManager.resize();
});

const sound = document.createElement('button');
sound.type = 'button';
sound.setAttribute('aria-label', 'Playground sound');
function setSound(enabled) {
    demo.options.playSound = enabled;
    sound.setAttribute('aria-pressed', String(enabled));
    sound.title = enabled ? 'Turn sound off' : 'Turn sound on';
    sound.style.color = enabled ? 'var(--accent)' : '';
    const mark = enabled ? 'M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14' : 'M16 9l6 6m0-6-6 6';
    sound.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z ${mark}"/></svg>`;
}
setSound(false);
sound.onclick = () => setSound(!demo.options.playSound);
const toolbar = playground.querySelector('header');
toolbar.querySelector('button').before(sound);
select('#restore').onclick = () => {
    toolbar.querySelector(demo.mode === 'docked' ? '.dock' : '.expand').click();
};

for (const button of document.querySelectorAll('.examples button')) {
    button.addEventListener('click', async () => {
        demo.focus();
        if (!(await demo.run(button.textContent))) notify('Cancel the current command or wait for it to finish.');
    });
}

const appearance = select('#appearance');
function updateThemeButton(dark) {
    appearance.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon');
    appearance.setAttribute('aria-label', dark ? 'Use light page theme' : 'Use dark page theme');
}
updateThemeButton(document.documentElement.classList.contains('dark'));
appearance.onclick = () => {
    const dark = document.documentElement.classList.toggle('dark');
    updateThemeButton(dark);
    try {
        localStorage.setItem('termo.pageTheme', dark ? 'dark' : 'light');
    } catch {
        // The switch still works for this visit if the browser blocks storage.
    }
};

for (const button of document.querySelectorAll('[data-example]')) {
    button.onclick = () => {
        for (const tab of document.querySelectorAll('[data-example]')) {
            tab.setAttribute('aria-pressed', tab === button);
            document.getElementById(tab.dataset.example).hidden = tab !== button;
        }
        select('.tabs [data-copy]').dataset.copy = button.dataset.example;
    };
}
for (const button of document.querySelectorAll('[data-copy]')) {
    let reset;
    button.onclick = async () => {
        const source = document.getElementById(button.dataset.copy);
        try {
            await navigator.clipboard.writeText(source.textContent);
            const symbol = button.querySelector('use');
            button.classList.add('copied');
            symbol.setAttribute('href', '#check');
            clearTimeout(reset);
            reset = setTimeout(() => {
                button.classList.remove('copied');
                symbol.setAttribute('href', '#copy');
            }, 1600);
            notify('Copied to clipboard');
        } catch {
            const range = document.createRange();
            range.selectNodeContents(source);
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
            notify('Use the copy shortcut to copy the selected text.');
        }
    };
}

const links = [...document.querySelectorAll('.chapters a')];
function markSection() {
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 1;
    const active = atEnd
        ? links.at(-1)
        : (links.findLast((a) => select(a.hash).getBoundingClientRect().top <= 105) ?? links[0]);
    for (const link of links) {
        if (link === active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
    }
}
addEventListener('scroll', markSection, { passive: true });
markSection();
