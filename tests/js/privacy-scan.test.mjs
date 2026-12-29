// tools/privacy-scan.sh, on small repositories that are made for the test. What it should stop is put together here from parts, or it would stop this file.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../../tools/privacy-scan.sh', import.meta.url));
const mail = ['someone', 'mail.test'].join('@');

/** What the scan says of one commit with a file and a message: before it is made, and after. */
function scan(t, { file = 'a.txt', content = 'x', message = 'one' }) {
    const folder = mkdtempSync(join(tmpdir(), 'scan-'));
    t.after(() => rmSync(folder, { recursive: true, force: true }));
    const terms = join(folder, '.git', 'terms');
    const options = { cwd: folder, encoding: 'utf8', env: { ...process.env, PRIVACY_TERMS: terms, GIT_CONFIG_GLOBAL: '/dev/null' } };
    const git = (...args) => execFileSync('git', ['-c', 'user.name=x', '-c', 'user.email=x@example.com', '-c', 'core.hooksPath=/dev/null', ...args], options);
    git('init', '-q');
    writeFileSync(terms, 'סודי\n');
    mkdirSync(join(folder, file, '..'), { recursive: true });
    writeFileSync(join(folder, file), content);
    git('add', '-A');
    const staged = spawnSync('sh', [script, '--staged'], options);
    git('commit', '-q', '-m', message);
    const history = spawnSync('sh', [script, '--history'], options);
    return [staged, history].map(({ status }) => status);
}

test('an ordinary commit passes', t => assert.deepEqual(scan(t, { file: 'שלום.txt', message: 'one\n\n- a line\n- another' }), [0, 0]));

for (const file of ['run.fit', 'ריצה.fit', 'נתונים/a.db', 'תיקייה/.env.local']) {
    test(`a data file is stopped: ${file}`, t => assert.deepEqual(scan(t, { file }), [1, 1]));
}

test('a private term is found in the name of a file and in its text', t => {
    assert.deepEqual(scan(t, { file: 'סודי.txt' }), [1, 1]);
    assert.deepEqual(scan(t, { content: 'זה סודי' }), [1, 1]);
});

test('every line of a message is read, also one that begins with a dash', t => {
    for (const line of [mail, 'סודי', ['C:', 'Users', 'x'].join('\\')]) {
        assert.deepEqual(scan(t, { message: `one\n\n- ${line}` }), [0, 1]);
    }
});
