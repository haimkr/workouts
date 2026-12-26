import assert from 'node:assert/strict';
import test from 'node:test';
import { pdf } from '../../page/pdf.js';

const page = { jpeg: Uint8Array.of(0xff, 0xd8, 0, 10, 13, 0xff, 0xd9), width: 10, height: 14, links: [{ x: 0, y: 0.9, width: 0.5, height: 0.1, url: 'https://example.org/a#2.x(y)z' }] };
const file = pdf({ title: 'בטן (1)', language: 'he', pages: [page, page] });
const text = Buffer.from(file).toString('latin1');

test('the table says where each object begins', () => {
    const table = Number(/startxref\n(\d+)/.exec(text)[1]);
    const rows = [...text.slice(table).matchAll(/^(\d{10}) 00000 n $/gm)].map(m => Number(m[1]));
    assert.equal(rows.length, 9);
    rows.forEach((start, i) => assert.ok(text.startsWith(`${i + 1} 0 obj\n`, start)));
});

test('a picture and a link go in as they are', () => {
    assert.equal(text.split('\xff\xd8\x00\n\r\xff\xd9').length, 3);
    assert.ok(text.includes('/URI(https://example.org/a#2.x\\(y\\)z)'));
    assert.ok(text.includes('/Rect[0.00 0.00 297.64 84.19]'));
    assert.ok(text.includes('/Title<feff05d105d8')); // Hebrew, and nothing in it can end the text
});
