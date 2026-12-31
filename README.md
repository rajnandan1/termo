# Termo

Termo adds a command line to your website. You define JavaScript functions, and visitors run them by name. [xterm.js](https://xtermjs.org/) displays their output. Commands run in the browser and have no system shell.

[Live demo and documentation](https://termo.rajnandan.com/) · [Upgrade from 0.x](https://github.com/rajnandan1/termo/blob/main/CHANGELOG.md)

![Termo playground with an example command line](https://termo.rajnandan.com/og.png)

## Quick start

For plain HTML, skip npm and use the [script tag](#script-tag). For a bundled app, install the package with npm.

```sh
npm install @rajnandan1/termo
```

Use this example in the client code of an npm project with a bundler such as Vite.

Here, `terminal` controls the floating window. The `term` argument is the xterm.js instance that displays output. The `args` array holds the arguments after the command name. Run this code after the page body exists.

```js
import Termo from '@rajnandan1/termo';

const terminal = new Termo({
    title: 'My terminal',
    commands: [
        {
            command: 'hello',
            description: 'Greet a visitor',
            action(term, args) {
                term.write('\r\nHello, ' + (args.join(' ') || 'world') + '!');
            },
        },
    ],
});

terminal.create();
terminal.show();
```

Type `hello "Ada Lovelace"` and press Enter. The terminal prints `Hello, Ada Lovelace!` The quotes keep the name in one argument.

### Script tag

Place these scripts at the end of the page body. The browser build provides the lowercase global `termo` and includes the styles. Type `help` to see the built-in commands. To add `hello`, copy the options object from Quick start into `new termo({ commands: [...] })`.

```html
<script src="https://termo.rajnandan.com/dist/termo.min.js?v=1.0.0-2"></script>
<script>
    const terminal = new termo();
    terminal.create();
    terminal.show();
</script>
```

### Embed in a page

Give the parent element a height. This npm example uses only built-in commands. To keep `hello`, add the `mount` option to the Quick start example. Use `show(false)` to leave keyboard focus on the page.

```html
<div id="console" style="height: 360px"></div>
```

```js
import Termo from '@rajnandan1/termo';

const terminal = new Termo({ mount: document.getElementById('console') });
terminal.create();
terminal.show(false);
```

When a page removes the terminal, call `terminal.destroy()`. The [React example](https://termo.rajnandan.com/#quick-start) shows how to do this in an effect.

## Commands

Each command has a name and a description. Use `action` to run code or `subCommands` to group related commands. A group entered on its own lists its subcommands. This TypeScript example defines a group.

```ts
import Termo, { type Command } from '@rajnandan1/termo';

const commands: Command[] = [
    {
        command: 'theme',
        description: 'Change the terminal colors',
        subCommands: [
            {
                command: 'light',
                description: 'Use light colors',
                action: () => terminal.setTheme('light'),
            },
        ],
    },
];

const terminal = new Termo({ commands });
terminal.create();
terminal.show();
```

Type `theme light` to change the colors. Termo ignores extra spaces between words. Single or double quotes preserve spaces within an argument.

Termo provides `help`, `clear` and `history`. A custom command with the same name takes precedence. Each terminal keeps its last 100 commands in memory until you call `destroy()`. The `clear` command removes output and keeps the history.

### Slow commands

An action receives the xterm.js terminal, an array of arguments and an `AbortSignal`. The signal tells the action when the visitor cancels it. Pass it to operations that support cancellation.

```js
const statusCommand = {
    command: 'status',
    description: 'Read the status from your site',
    async action(term, args, signal) {
        const response = await fetch('/status', { signal });
        if (!response.ok) throw new Error('Status unavailable');
        const message = await response.text();
        if (!signal.aborted) term.write('\r\n' + message);
    },
};
```

This example needs a `/status` route on your site. Define the command first, then use `new Termo({ commands: [statusCommand] })`.

Return the promise from an asynchronous action. Visitors can edit their next command while they wait. If they press Enter too soon, Termo keeps the draft. Press Enter again after the action ends to submit it. If the action fails, Termo prints the error and accepts another command.

With no text selected, Ctrl+C lets visitors submit another command immediately. An action that ignores the signal can continue to run and write output after cancellation.

## Options

You can call `new Termo()` without any options. TypeScript users can import `InitOptions`, `Command`, `Mode` and `Theme` from the package.

| Option | Default | Purpose |
| --- | --- | --- |
| `mount` | No mount | Embed in this element or omit it for a floating window. |
| `title` | `Termo` | Display plain text in the title bar. |
| `prompt` | `$` | Prefix each command. |
| `welcomeMessage` | A hint about `help` | Set the first message. Use `''` for a blank screen. |
| `commands` | `[]` | Add your own commands. |
| `theme` | `dark` | Select `dark` or `light`. |
| `fontFamily` | System monospace | Set the font for commands and output. |
| `playSound` | `false` | Play a local tone on open, hide and command entry. |
| `terminalOptions` | 14 px text, 1.35 line height | Override [xterm.js settings](https://xtermjs.org/docs/api/terminal/interfaces/iterminaloptions/) such as `fontSize` and `theme`. Explicit colors take precedence over the Termo theme. |

## Methods

| Method | Effect |
| --- | --- |
| `create()` | Add the hidden terminal. A second call requires `destroy()` first. |
| `show(focus = true)` | Display the terminal and optionally focus the input. |
| `focus()` | Move keyboard focus to the visible command line. |
| `hide()` | Hide the window without loss of output or history. |
| `dock()` | Attach the window to the bottom of the screen. |
| `float()` | Make the window draggable. |
| `setTheme('light' \| 'dark')` | Change the window and output colors. |
| `run(line)` | Submit a command. The promise resolves to `false` for blank input or a busy terminal. A result of `true` means Termo accepted the command, even if its action failed. |
| `clear()` | Clear the output. |
| `destroy()` | Signal cancellation and remove the terminal. You can call `create()` again. |

The initial `terminal.state` is `initiated`. Both `create()` and `hide()` set it to `minimized`. The other states are `open` and `destroyed`. The value of `terminal.mode` is `embedded`, `floating` or `docked`. After creation, `terminal.terminalManager.terminal` gives you the xterm.js instance.

To let visitors reopen a hidden terminal, give a button the ID `open-terminal` and connect it to `show()`.

```js
document.getElementById('open-terminal').onclick = () => terminal.show();
```

## Keyboard shortcuts

| Keys | Action |
| --- | --- |
| Tab after text | Complete a name or show matches. Press Tab again to leave a list of matches. |
| Up / Down | Recall a previous command or return to your draft. |
| Ctrl+C | Cancel the active command or clear the draft when no text is selected. |
| Ctrl+U | Clear the draft. |
| Ctrl+L | Clear the output. |
| Escape | Hide a standalone terminal. If you used the toolbar to float or dock an embedded terminal, return it to its parent. |

## Local development

Run these commands from the root of the Termo repository.

1. Run `npm ci` to install dependencies.
2. Run `npm test` to rebuild the package and run the command tests.
3. Run `python3 -m http.server 8000 --bind 127.0.0.1` to serve the demo.
4. Open [the demo](http://127.0.0.1:8000/) or [the browser tests](http://127.0.0.1:8000/test/browser.html).

The demo loads `dist/termo.min.js`. Run `npm run watch` to rebuild it as you edit the source.

## License

[MIT](https://github.com/rajnandan1/termo/blob/main/LICENSE)
