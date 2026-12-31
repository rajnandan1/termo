import { readFileSync } from 'node:fs';
import typescript from 'rollup-plugin-typescript2';
import terser from '@rollup/plugin-terser';
import resolve from '@rollup/plugin-node-resolve';

export default {
    input: 'src/index.ts',
    output: [
        { file: 'dist/termo.min.js', name: 'termo', format: 'umd' },
        { file: 'dist/termo.cjs', format: 'cjs', exports: 'default' },
        { file: 'dist/termo.esm.js', format: 'es' },
    ],
    plugins: [
        resolve({ browser: true }),
        {
            name: 'terminal-assets',
            load(id) {
                if (id.endsWith('.css')) return 'export default ' + JSON.stringify(readFileSync(id, 'utf8'));
            },
            generateBundle() {
                this.emitFile({
                    type: 'asset',
                    fileName: 'index.d.cts',
                    source: "declare const Termo: typeof import('./index.js', { with: { 'resolution-mode': 'import' } }).default;\nexport = Termo;\n",
                });
            },
        },
        typescript({ clean: true }),
        terser(),
    ],
};
