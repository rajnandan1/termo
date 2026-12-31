# Release notes

## 1.0.0

Termo now keeps the input separate from terminal output. You can finish a draft while a command runs. A failed command no longer changes the next one.

### Upgrade from 0.x

- Use `import Termo from '@rajnandan1/termo'` with npm or `new termo()` with a script tag. The CommonJS entry supports `require('@rajnandan1/termo')`.
- The title is optional. Terminals can share a title. Each terminal has its own command list, history and styles.
- The default theme is dark. Set `theme: 'light'` for light colors. Sound is off by default. Set `playSound: true` for local tones.
- The library no longer includes the network-dependent `joke` command. Register your own if you need it.
- Use `run(line)` to submit a command. The native input field handles text. The xterm.js instance handles output. Code that sent keystrokes directly to xterm.js must use the new input path.
- Termo now isolates its styles in a shadow root. Use `theme`, `fontFamily` and `terminalOptions` to customize the terminal.
- Quoted text forms one argument. Repeated spaces between arguments no longer produce empty arguments. Use `""` for an empty argument.

### New controls

- Pass a parent element as `mount` to embed Termo. The toolbar can dock the terminal or move it into a floating window.
- Press Tab to complete commands and subcommands. The arrow keys recall past commands and restore the draft.
- Use Ctrl+C or the stop button to cancel a command. Actions receive an `AbortSignal` as their third argument. They must honor it to stop work.
- Use `history` to see the last 100 commands in the current terminal. The history disappears when you call `destroy()`.

### Fixes

- The docked terminal now fits the browser width as you resize the window. Its scrollbar spans the full output area.
- A hidden terminal releases keyboard focus. Window controls and method calls now report the same mode.
- Subcommands wait for their actions to finish. The terminal accepts new commands after an error.
- The help list survives a restart. Unicode titles work, and Termo displays them as text.
- The package includes TypeScript declarations for both module formats and uses xterm.js 6.
