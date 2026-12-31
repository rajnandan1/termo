# Termo

Termo runs JavaScript commands that a website supplies. The browser owns the input field. xterm.js displays output.

## Before an edit

1. Run `git status --short` and preserve unrelated work.
2. Use codebase-memory-mcp for code discovery. If the project has no index, run `index_repository` first.
3. Find symbols with `search_graph`, trace callers with `trace_path`, and read the relevant code with `get_code_snippet`. Use `query_graph` for complex relationships. Use text search for literals, configuration, non-code files or gaps in the graph.

## Where changes belong

- For public methods and types, start with `src/index.ts` and `src/interfaces.ts`. Keep the npm default export `Termo` and the browser global `termo` usable.
- For command names, arguments, completion and built-ins, use `src/commands.ts`. Keep history and cancellation in `src/session.ts`. Each terminal owns its data. Leave caller-supplied arrays unchanged.
- For keyboard input and xterm.js output, use `src/terminal.ts`. A slow command must preserve the next draft. The visitor must submit that draft explicitly.
- For window controls, use `src/window.ts` and `src/stylesheet.ts`. The terminal uses a shadow root. Page styles in `styles.css` do not reach the toolbar.
- For the Playground and its sample commands, use `main.js` and `index.html`. The sound button changes `demo.options.playSound` on the live instance. Keep sound off on page load.
- For public behavior changes, update `README.md`, the examples in `index.html` and the relevant release notes in `CHANGELOG.md`. For a site redesign, check the documentation, social metadata and `og.png` together.

## Checks

Run commands from the repository root. CI uses Node.js 22.

1. On a fresh checkout, run `npm ci`.
2. For library or package changes, run `npm test`. It rebuilds `dist/`, tests commands and installs the package in a temporary TypeScript project. CI checks the generated files against Git. Include regenerated files with source changes. Never edit `dist/` by hand.
3. For browser changes, run `python3 -m http.server 8000 --bind 127.0.0.1`. The demo loads `dist/termo.min.js`. If you edit TypeScript during preview, run `npm run build` before you reload.
4. Use ego-browser to check `http://127.0.0.1:8000/test/browser.html` for `PASS`. This check runs separately from `npm test`.
5. Test the changed behavior at `http://127.0.0.1:8000/` at desktop and phone widths. For command changes, try `wait`, type a draft, cancel with Ctrl+C and submit the draft. Stop the local server after the checks.

Use Simplified Technical English in replies. State what you tested and what remains unverified. Keep paths, commands and error text exact.
