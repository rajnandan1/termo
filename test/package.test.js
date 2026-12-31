import { test } from 'node:test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

test('a new project can install the package and use both module formats', (t) => {
    const cwd = mkdtempSync(join(tmpdir(), 'termo-consumer-'));
    t.after(() => rmSync(cwd, { recursive: true, force: true }));
    const npm = (...args) =>
        execFileSync(process.execPath, [process.env.npm_execpath, ...args], { cwd, encoding: 'utf8' });
    writeFileSync(join(cwd, 'package.json'), '{"name":"consumer","private":true}');
    const archive = npm('pack', process.cwd(), '--silent', '--ignore-scripts').trim();
    npm('install', '--ignore-scripts', '--no-audit', '--no-fund', '--prefer-offline', './' + archive);
    const esm = "import Termo from '@rajnandan1/termo';";
    const common = "const Termo = require('@rajnandan1/termo');";
    for (const entry of [esm, common]) {
        execFileSync(process.execPath, ['-e', entry + 'new Termo();'], { cwd });
    }
    writeFileSync(
        join(cwd, 'app.mts'),
        esm +
            `
        new Termo({title:'Termo'});
        new Termo({commands:[{command:'theme',description:'Colors',subCommands:[
            {command:'light',description:'Day',action:async term=>term.write('light')}
        ]}]});
    `,
    );
    writeFileSync(join(cwd, 'app.cts'), "import Termo = require('@rajnandan1/termo'); new Termo();");
    execFileSync(
        process.execPath,
        [
            resolve('node_modules/typescript/bin/tsc'),
            '--module',
            'NodeNext',
            '--target',
            'es2022',
            '--strict',
            '--noEmit',
            'app.mts',
            'app.cts',
        ],
        { cwd, stdio: 'inherit' },
    );
});
