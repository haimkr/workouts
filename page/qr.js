// A QR code of a link, as rows of dark and light squares (ISO/IEC 18004): bytes, middle error correction, versions 1 to 20.
// Pure, so it is tested in Node.
const CHECK_WORDS = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26]; // in each block
const BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];

const EXP = new Uint8Array(510);
const LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) {
    EXP[i] = EXP[i + 255] = x;
    LOG[x] = i;
    x = (x << 1) ^ (x > 127 ? 0x11d : 0);
}
const times = (a, b) => a && b ? EXP[LOG[a] + LOG[b]] : 0;

/** Where the middles of the small squares are, in both directions. */
export function alignment(version) {
    if (version === 1) {
        return [];
    }
    const count = Math.floor(version / 7) + 2;
    const step = Math.ceil((version * 4 + 4) / (count * 2 - 2)) * 2;
    return [6, ...Array.from({ length: count - 1 }, (_, i) => version * 4 + 10 - (count - 2 - i) * step)];
}

/** All the words that fit in a version, those for checking included. */
export function capacity(version) {
    const count = alignment(version).length;
    const bits = (16 * version + 128) * version + 64 - (count ? (25 * count - 10) * count - 55 : 0) - (version > 6 ? 36 : 0);
    return bits >> 3;
}

function checkWords(words, count) {
    let divisor = [1];
    for (let i = 0; i < count; i++) {
        divisor = [...divisor, 0].map((c, j) => c ^ times(divisor[j - 1] ?? 0, EXP[i]));
    }
    const rest = [...words, ...Array(count).fill(0)];
    for (let i = 0; i < words.length; i++) {
        const first = rest[i];
        divisor.forEach((c, j) => { rest[i + j] ^= times(c, first); });
    }
    return rest.slice(words.length);
}

/** The words of the text and those for checking, in the order in which they are drawn. */
function wordsOf(bytes, version) {
    const [checks, blocks] = [CHECK_WORDS[version - 1], BLOCKS[version - 1]];
    const all = capacity(version);
    const room = all - checks * blocks;
    const bits = [];
    const put = (value, length) => { for (let i = length - 1; i >= 0; i--) { bits.push((value >> i) & 1); } };
    put(4, 4);
    put(bytes.length, version < 10 ? 8 : 16);
    bytes.forEach(b => put(b, 8));
    put(0, Math.min(4, room * 8 - bits.length));
    put(0, -bits.length & 7);
    for (let filler = 0xec; bits.length < room * 8; filler ^= 0xec ^ 0x11) {
        put(filler, 8);
    }
    const words = Array.from({ length: room }, (_, i) => bits.slice(i * 8, i * 8 + 8).reduce((sum, bit) => sum * 2 + bit, 0));
    const short = blocks - all % blocks; // the blocks after these have one word more
    const parts = [];
    for (let i = 0, at = 0; i < blocks; i++) {
        const length = Math.floor(all / blocks) - checks + (i < short ? 0 : 1);
        parts.push(words.slice(at, at += length));
    }
    const ends = parts.map(part => checkWords(part, checks));
    const mixed = lists => Array.from({ length: Math.max(...lists.map(l => l.length)) }, (_, i) => lists.map(l => l[i]).filter(w => w !== undefined)).flat();
    return [...mixed(parts), ...mixed(ends)];
}

export const MASKS = [
    (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => (x * y) % 2 + (x * y) % 3 === 0,
    (x, y) => ((x * y) % 2 + (x * y) % 3) % 2 === 0, (x, y) => ((x + y) % 2 + (x * y) % 3) % 2 === 0,
];

/** Fifteen bits that say which correction and which mask: the middle correction is 00. */
export function formatBits(mask) {
    let rest = mask;
    for (let i = 0; i < 10; i++) {
        rest = (rest << 1) ^ ((rest >> 9) * 0x537);
    }
    return ((mask << 10) | rest) ^ 0x5412;
}

function versionBits(version) {
    let rest = version;
    for (let i = 0; i < 12; i++) {
        rest = (rest << 1) ^ ((rest >> 11) * 0x1f25);
    }
    return (version << 12) | rest;
}

/** The squares that are the same whatever the text is; the others stay undefined. */
export function frame(version, mask) {
    const size = version * 4 + 17;
    const rows = Array.from({ length: size }, () => Array(size).fill(undefined));
    const set = (x, y, isDark) => { if (rows[y]?.[x] !== undefined || (y >= 0 && y < size && x >= 0 && x < size)) { rows[y][x] = Boolean(isDark); } };
    for (let i = 0; i < size; i++) {
        set(6, i, i % 2 === 0);
        set(i, 6, i % 2 === 0);
    }
    for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
        for (let dy = -4; dy <= 4; dy++) {
            for (let dx = -4; dx <= 4; dx++) {
                const away = Math.max(Math.abs(dx), Math.abs(dy));
                set(cx + dx, cy + dy, away !== 2 && away !== 4);
            }
        }
    }
    const middles = alignment(version);
    const last = middles.length - 1;
    middles.forEach((cx, i) => middles.forEach((cy, j) => {
        if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) {
            return;
        }
        for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
                set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
            }
        }
    }));
    const format = formatBits(mask);
    for (let i = 0; i < 15; i++) {
        const bit = (format >> i) & 1;
        i < 6 ? set(8, i, bit) : i < 8 ? set(8, i + 1, bit) : i === 8 ? set(7, 8, bit) : set(14 - i, 8, bit);
        i < 8 ? set(size - 1 - i, 8, bit) : set(8, size - 15 + i, bit);
    }
    set(8, size - 8, true);
    if (version > 6) {
        const bits = versionBits(version);
        for (let i = 0; i < 18; i++) {
            const [a, b] = [size - 11 + i % 3, Math.floor(i / 3)];
            set(a, b, (bits >> i) & 1);
            set(b, a, (bits >> i) & 1);
        }
    }
    return rows;
}

/** The free squares in the order in which the bits go: two columns at a time from the right, up and then down. */
export function* path(rows) {
    const size = rows.length;
    for (let right = size - 1, isUp = true; right > 0; right -= 2, isUp = !isUp) {
        right -= right === 6 ? 1 : 0;
        for (let i = 0; i < size; i++) {
            for (const x of [right, right - 1]) {
                const y = isUp ? size - 1 - i : i;
                if (rows[y][x] === undefined) {
                    yield [x, y];
                }
            }
        }
    }
}

/** How hard it is to read: long runs, blocks, patterns like the large corners, and too much of one colour. */
function penalty(rows) {
    const size = rows.length;
    let sum = 0;
    for (const lines of [rows, rows.map((_, x) => rows.map(row => row[x]))]) {
        for (const line of lines) {
            const text = line.map(Number).join('');
            for (const run of text.match(/0{5,}|1{5,}/g) ?? []) {
                sum += run.length - 2;
            }
            sum += 40 * [...text.matchAll(/(?=10111010000|00001011101)/g)].length;
        }
    }
    for (let y = 1; y < size; y++) {
        for (let x = 1; x < size; x++) {
            sum += rows[y][x] === rows[y - 1][x] && rows[y][x] === rows[y][x - 1] && rows[y][x] === rows[y - 1][x - 1] ? 3 : 0;
        }
    }
    const dark = rows.flat().filter(Boolean).length / size / size;
    return sum + 10 * Math.floor(Math.abs(dark - 0.5) * 20);
}

/** @returns {boolean[][] | null} true is dark; null when the text is too long. A light edge of 4 squares has to be left around it. */
export function qr(text) {
    const bytes = [...new TextEncoder().encode(text)];
    const version = BLOCKS.findIndex((blocks, i) => capacity(i + 1) - blocks * CHECK_WORDS[i] >= bytes.length + (i < 9 ? 2 : 3)) + 1;
    if (version === 0) {
        return null;
    }
    const words = wordsOf(bytes, version);
    const drawn = MASKS.map((isTurned, mask) => {
        const rows = frame(version, mask);
        [...path(rows)].forEach(([x, y], i) => {
            const bit = ((words[i >> 3] ?? 0) >> (7 - (i & 7))) & 1;
            rows[y][x] = Boolean(bit) !== isTurned(x, y);
        });
        return rows;
    });
    const hardness = drawn.map(penalty);
    return drawn[hardness.indexOf(Math.min(...hardness))];
}
