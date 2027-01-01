// Makes the small pictures of the exercises that have a figure in three dimensions: page/strip/<figure>-<number>-<frames>-<high>.webp, all the frames of one movement side by side; high is how much of the height the figure takes, in percent.
// The page is served first (tools/docker.sh page and serve), and Edge draws them without a window. It draws only what is new or moves in another way since its picture was made; tests/js/strips.test.mjs tells when.
// A change in the looks alone doesn't need new pictures: when it is large enough to be seen in the lists, draw them "all" (hours, and 12 MB more in the history).
//   node tools/pictures/make.mjs [numbers, as 6,14, or all]
import { readdirSync, rmSync, writeFileSync } from 'node:fs';
import { marks, saved, written } from './made.mjs';
import { studio } from './studio.mjs';

const folder = new URL('../../page/strip/', import.meta.url), asked = process.argv[2];

const now = marks(), kept = saved(), files = () => readdirSync(folder).filter(f => f.endsWith('.webp')), nameOf = file => file.split('-').slice(0, 2).join('-');
const there = new Set(files().map(nameOf)), only = asked && asked !== 'all' ? asked.split(',') : null;
const old = [...now.keys()].filter(key => only ? only.includes(key.split('-')[1]) : asked === 'all' || !there.has(key) || kept.get(key) !== now.get(key));

/** The pictures of one figure that are to be drawn, in a browser of its own: how many bytes. */
async function draw(name, port) {
    const numbers = old.filter(key => key.startsWith(name + '-')).map(key => Number(key.split('-')[1]));
    if (numbers.length === 0) return 0;
    const { run, close } = await studio(port);
    let size = 0;
    for (const number of numbers) {
        const [frames, high, picture] = await run(`return strip('${name}', ${number})`), bytes = Buffer.from(picture.split(',')[1], 'base64');
        readdirSync(folder).filter(f => f.startsWith(`${name}-${number}-`)).forEach(f => rmSync(new URL(f, folder)));
        writeFileSync(new URL(`${name}-${number}-${frames}-${high}.webp`, folder), bytes);
        kept.set(`${name}-${number}`, now.get(`${name}-${number}`));
        writeFileSync(new URL('made-of.txt', folder), written(kept)); // at once, so that what was stopped goes on from the same place
        size += bytes.length;
    }
    close();
    return size;
}

const sizes = await Promise.all([draw('man', 9780), draw('woman', 9781)]);
files().filter(f => !now.has(nameOf(f))).forEach(f => rmSync(new URL(f, folder)));
[...kept.keys()].filter(key => !now.has(key)).forEach(key => kept.delete(key));
writeFileSync(new URL('made-of.txt', folder), written(kept));
console.log(`${old.length} of ${now.size} pictures drawn, ${Math.round((sizes[0] + sizes[1]) / 1024)} KB`);
process.exit(0);
