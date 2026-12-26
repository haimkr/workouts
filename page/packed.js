// Packs a program into few characters: numbers in as many bits as they need, six bits in each character of the link. The C# side is src/Workouts/Packed.cs.
// A sign at the end holds twelve bits that come from all the others, so a letter that changed on the way is noticed.
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/** The common times in four bits; another one is written whole after 15. A list never changes: old links are read with it. */
const WORK = [10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 80, 90, 100, 120];
const REST = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 75, 90, 120, 180];

/** Five bits for a common letter; 31 says that seven bits of any letter come. */
const HEBREW = ' אבגדהוזחטיךכלםמןנסעףפץצקרשת,-"';
const LATIN = " abcdefghijklmnopqrstuvwxyz,-'.";
const ANY = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') + 'אבגדהוזחטיךכלםמןנסעףפץצקרשת׳״־–';

const signOf = text => {
    let sign = 0x5a5;
    for (const letter of text) {
        sign = (sign * 31 + LETTERS.indexOf(letter) + 1) % 4093; // a prime, so each place counts
    }
    return LETTERS[sign >> 6] + LETTERS[sign & 63];
};

export function packer() {
    const bits = [];
    const put = (value, count) => {
        for (let i = count - 1; i >= 0; i--) {
            bits.push((value >> i) & 1);
        }
    };
    const long = value => { // seven bits, and then four more as long as there are
        put(value & 127, 7);
        for (let left = value >> 7; ; left >>= 4) {
            put(left > 0 ? 1 : 0, 1);
            if (left === 0) {
                return;
            }
            put(left & 15, 4);
        }
    };
    const listed = (list, value, count) => {
        const at = list.indexOf(value);
        put(at < 0 ? 15 : at, 4);
        at < 0 && put(value, count);
    };
    const asLetters = (name, table) => [...name].map(c => table.includes(c) ? [table.indexOf(c), 5] : [31 * 128 + ANY.indexOf(c), 12]);
    return {
        put, long,
        work: value => listed(WORK, value, 11),
        rest: value => listed(REST, value, 10),
        name: name => {
            put(name === null ? 0 : 1, 1);
            if (name !== null) {
                const [hebrew, latin] = [HEBREW, LATIN].map(table => asLetters(name, table));
                const size = letters => letters.reduce((sum, [, count]) => sum + count, 0);
                const isLatin = size(latin) < size(hebrew);
                put(isLatin ? 1 : 0, 1);
                put(name.length - 1, 6);
                (isLatin ? latin : hebrew).forEach(([value, count]) => put(value, count));
            }
        },
        text: () => {
            let text = '';
            for (let i = 0; i < bits.length; i += 6) {
                text += LETTERS[[0, 1, 2, 3, 4, 5].reduce((sum, j) => sum * 2 + (bits[i + j] ?? 0), 0)];
            }
            return text + signOf(text);
        },
    };
}

/** Reads what a packer wrote, or null when the sign at the end is another one. Past the end it throws a RangeError. */
export function unpacker(text) {
    const inside = text.slice(0, -2);
    if (!/^[A-Za-z0-9_-]+$/.test(text) || signOf(inside) !== text.slice(-2)) {
        return null;
    }
    let at = 0;
    const take = count => {
        let value = 0;
        for (; count > 0; count--, at++) {
            if (at >= inside.length * 6) {
                throw new RangeError('The code ends too early.');
            }
            value = value * 2 + ((LETTERS.indexOf(inside[Math.floor(at / 6)]) >> (5 - at % 6)) & 1);
        }
        return value;
    };
    const listed = (list, count) => list[take(4)] ?? take(count);
    return {
        take,
        long: () => {
            let value = take(7);
            for (let shift = 7; take(1) === 1; shift += 4) {
                if (shift > 11) {
                    throw new RangeError('Not a number of an exercise.');
                }
                value += take(4) << shift;
            }
            return value;
        },
        work: () => listed(WORK, 11),
        rest: () => listed(REST, 10),
        name: () => {
            if (take(1) === 0) {
                return null;
            }
            const table = take(1) === 1 ? LATIN : HEBREW;
            return Array.from({ length: take(6) + 1 }, () => {
                const letter = take(5);
                return letter < 31 ? table[letter] : ANY[take(7)] ?? '\0';
            }).join('');
        },
    };
}
