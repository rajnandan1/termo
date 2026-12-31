import xterm from '@xterm/xterm/css/xterm.css';

export default xterm +
    `
:host {
    --ink: #ebecef;
    --surface: #191a1e;
    --bar: #232429;
    --line: #33353c;
    --muted: #acafb9;
    --accent: #ff8759;
    --hover: #393b41;
    position: fixed;
    display: block;
    z-index: 2147483646;
    bottom: 16px;
    right: 16px;
    width: min(680px, 100vw - 32px);
    height: min(440px, 100dvh - 32px);
    color-scheme: dark;
    font: 14px/1.4 system-ui, sans-serif;
    text-align: left;
    letter-spacing: normal;
    color: var(--ink);
}
:host([hidden]) {display:none !important}
:host([data-theme="light"]) {
    color-scheme: light;
    --ink:#232529;
    --surface:#fff;
    --bar:#f7f8fa;
    --line:#dedfe3;
    --muted:#616673;
    --accent:#ba3f14;
    --hover:#e6e7ec;
}
:host([mode="embedded"]) {position:relative; inset:auto; width:100%; height:100%; z-index:auto}
:host([mode="docked"]) {inset:auto 0 0; width:100%; height:min(360px, 65dvh)}
.window {
    display:flex;
    height:100%;
    flex-direction:column;
    background:var(--surface);
    border:1px solid var(--line);
    border-radius:15px;
    overflow:hidden;
    box-sizing:border-box;
    box-shadow:0 24px 54px -20px #11142150, 0 5px 16px -8px #11142133;
}
:host([mode="docked"]) .window {border-radius:0}
header, form, button {display:flex;align-items:center}
header {
    background:var(--bar);
    border-bottom:1px solid var(--line);
    min-height:48px;
    padding:0 10px 0 18px;
    gap:3px;
    user-select:none;
}
:host([mode="floating"]) header {cursor:grab;touch-action:none}
:host([mode="floating"]) header:active {cursor:grabbing}
.title {min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;font-size:13px;font-weight:550;margin:0 8px}
button {
    justify-content:center;
    width:32px;height:32px;flex-shrink:0;
    cursor:pointer;border:0;color:var(--muted);background:none;border-radius:7px;padding:0;
}
button:hover {background:var(--hover);color:var(--ink)}
button:focus-visible {outline:2px solid var(--accent)}
svg {width:17px;height:17px;flex-shrink:0;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
header > svg {color:var(--accent);width:19px;height:19px;stroke-width:2.5}
.output {flex:1;min-height:0;overflow:hidden}
.output .xterm {padding:18px 20px 8px}
.output .xterm-viewport {background:transparent;overflow:hidden}
/* The scrollbar spans whole rows. Leave any fractional row in the toolbar. */
:host([mode="docked"]) .window:not(.fitting) header {flex-grow:1}
:host([mode="docked"]) .window:not(.fitting) .output {flex:0 1 auto}
:host([mode="docked"]) .output .xterm {padding:0 0 0 20px}
form {border-top:1px solid var(--line);padding-right:14px;min-height:54px;margin:0}
form:focus-within {box-shadow:inset 0 -2px var(--accent)}
label {display:flex;align-items:center;align-self:stretch;flex:1;min-width:0;gap:12px;padding:0 12px 0 20px;cursor:text}
.prompt {font:600 16px monospace;color:var(--accent);max-width:40%;text-overflow:ellipsis;white-space:nowrap;overflow:hidden}
input {order:1;align-self:stretch;background:none;border:0;outline:0;padding:0;min-width:0;flex:1;color:inherit;caret-color:var(--accent)}
input::placeholder {color:var(--muted)}
/* Only the empty field uses a block. Let the browser position the caret during editing. */
label:has(input:placeholder-shown)::after {
    content:"";width:8px;height:15px;border:1px solid var(--accent);margin-right:-5px;flex:none;
}
label:has(input:placeholder-shown) input {caret-color:transparent}
label:has(input:placeholder-shown:focus)::after {background:var(--accent)}
@media (prefers-reduced-motion:no-preference) {
    label:has(input:placeholder-shown)::after {animation:blink 1s step-end infinite}
    @keyframes blink {50% {opacity:0}}
}
.send {background:var(--bar);border:1px solid var(--line);height:27px;width:33px}
label:has(input:not(:placeholder-shown)) + .send {background:var(--accent);color:var(--surface)}
.status {color:var(--muted);font:13px/1.5 monospace;overflow:auto;max-height:4.5em;overflow-wrap:anywhere}
.status:not(:empty) {padding:6px 20px}
.stop, form[aria-busy] .send {display:none}
form[aria-busy] .stop {display:flex;color:var(--accent)}
@media (pointer:coarse) {
    button, .send {width:42px;height:42px}
    input {font-size:16px !important}
}
@media (max-width:540px) {
    :host([mode="floating"]) {right:6px;bottom:6px;width:calc(100vw - 12px);height:min(460px,100dvh - 12px)}
    .output .xterm {padding:14px 12px 6px}
    :host([mode="docked"]) .output .xterm {padding-left:12px}
    header {padding:0 8px 0 12px}
    label {padding-left:12px}
    form {padding-right:8px}
}
`;
