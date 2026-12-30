import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tidy } from '../../page/code.js';
import { listOf, readFound, writeFound } from '../../page/found.js';

const none = { goal: '', length: '', level: '', sport: '', standing: '', text: '' };
const offered = { goal: ['Legs'], length: ['1', '2'], level: ['1', '2'], sport: ['skate'], standing: ['yes'], gear: ['None', 'Step', 'Band'] };

test('a list comes back from its link', () => {
    for (const list of ['ready', 'programs', 'exercises']) for (const [filters, gear] of [[{ ...none, sport: 'skate', level: '2' }, []], [{ ...none, text: 'למחליקים' }, []], [{ ...none, text: 'a & b=c #1?' }, ['Step', 'Band']], [{ ...none, standing: 'yes' }, ['None']], [none, []]]) {
        const code = writeFound(list, filters, new Set(gear));
        assert.ok(listOf(code) === list && /^[\x21-\x7e]+$/.test(code), code);
        assert.deepEqual(readFound(tidy('#' + code), offered), { filters, gear: new Set(gear) });
    }
});

test('what the page does not offer is left out', () => {
    const { filters, gear } = readFound(`ready?sport=chess&level=__proto__&goal=Legs&other=1&gear=Step.Rocket&text=${'x'.repeat(500)}`, offered);
    assert.deepEqual(filters, { ...none, goal: 'Legs', text: 'x'.repeat(60) });
    assert.deepEqual([...gear], ['Step']);
    assert.deepEqual(['ready', '2.abc', 'mine?text=a', 'constructor?a=b'].map(listOf), [null, null, null, null]);
});
