import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { versionIn } from '../../page/version.js';

test('the version is found in an address and in the page, and nowhere else', () => {
    const page = readFileSync(new URL('../../page/index.html', import.meta.url), 'utf8');
    assert.equal(versionIn(page), null);
    assert.equal(versionIn(page.replaceAll('{version}', 'v-0123456789')), 'v-0123456789');
    assert.equal(versionIn('https://example.org/workouts/v-abcdef0123/update.js'), 'v-abcdef0123');
    assert.equal(versionIn('<h1>Not found</h1>'), null);
});
