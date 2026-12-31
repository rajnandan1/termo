import type { InitOptions, Mode } from './interfaces.js';
export declare function createWindow(options: InitOptions, signal: AbortSignal): HTMLDivElement;
export declare function setWindowMode(host: HTMLDivElement, mode: Mode): void;
