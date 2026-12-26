import assert from 'node:assert/strict';
import test from 'node:test';
import { alignment, capacity, formatBits, frame, MASKS, path, qr } from '../../page/qr.js';

// The other way around, written apart from the encoder: from the squares back to the text.
const CHECKS = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26];
const BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];
const multiply = (a, b) => { let r = 0; for (; b; b >>= 1) { r ^= b & 1 ? a : 0; a = (a << 1) ^ (a > 127 ? 0x11d : 0); } return r; };

function read(rows) {
    const version = (rows.length - 17) / 4;
    const cells = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
    const format = cells.reduce((sum, [x, y], i) => sum | (rows[y][x] ? 1 << i : 0), 0) ^ 0x5412;
    assert.equal(format >> 13, 0, 'the middle correction');
    const mask = format >> 10;
    const bits = [...path(frame(version, mask))].map(([x, y]) => Number(rows[y][x] !== MASKS[mask](x, y)));
    const total = capacity(version);
    const words = Array.from({ length: total }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8).join(''), 2));
    const [checks, count] = [CHECKS[version - 1], BLOCKS[version - 1]];
    const long = total % count;
    const size = Math.floor(total / count) - checks;
    const blocks = Array.from({ length: count }, () => []);
    let at = 0;
    for (let i = 0; i <= size; i++) {
        blocks.forEach((block, b) => { if (i < size || b >= count - long) { block.push(words[at++]); } });
    }
    const data = blocks.flat();
    for (let i = 0; i < checks; i++) {
        blocks.forEach(block => block.push(words[at++]));
    }
    for (const block of blocks) {
        for (let i = 0, power = 1; i < checks; i++, power = multiply(power, 2)) {
            assert.equal(block.reduce((sum, w) => multiply(sum, power) ^ w, 0), 0, 'the words for checking agree');
        }
    }
    const text = data.map(w => w.toString(2).padStart(8, '0')).join('');
    assert.equal(text.slice(0, 4), '0100');
    const wide = version < 10 ? 8 : 16;
    const length = parseInt(text.slice(4, 4 + wide), 2);
    return new TextDecoder().decode(Uint8Array.from({ length }, (_, i) => parseInt(text.slice(4 + wide + i * 8, 12 + wide + i * 8), 2)));
}

test('the tables of the standard', () => {
    assert.equal(formatBits(0), 0b101010000010010);
    assert.equal(formatBits(5), 0b100000011001110);
    assert.deepEqual([1, 2, 7, 10, 14, 20].map(alignment), [[], [6, 18], [6, 22, 38], [6, 28, 50], [6, 26, 46, 66], [6, 34, 62, 90]]);
    assert.deepEqual([1, 2, 5, 7, 10, 20].map(capacity), [26, 44, 134, 196, 346, 1085]);
});

test('a text of any length comes back', () => {
    for (const length of [1, 14, 15, 26, 27, 62, 84, 106, 122, 180, 213, 214, 300, 400, 500, 600, 666]) {
        const text = Array.from({ length }, (_, i) => 'https://example.org/#2.Ab-_z09'[(i * 7 + length) % 30]).join('');
        assert.equal(read(qr(text)), text);
    }
    assert.equal(qr('x'.repeat(667)), null);
});
