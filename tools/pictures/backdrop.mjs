// Makes what is behind the page: page/backdrop/<man|woman>.webp, ten exercises in two columns, that repeat. The style of the page makes them faint.
// They are drawn without a floor, which in the dark was seen as a pale plate. The page is served first (tools/docker.sh page and serve).
//   node tools/pictures/backdrop.mjs
import { writeFileSync } from 'node:fs';
import { marks, ON_THE_BACKDROP, written } from './made.mjs';
import { studio } from './studio.mjs';

const folder = new URL('../../page/backdrop/', import.meta.url);

async function draw(name, port) {
    const { run, close } = await studio(port);
    const picture = await run(`
        const SIZE = 340, HIGH = 360, numbers = ${JSON.stringify(ON_THE_BACKDROP)}, all = document.createElement('canvas'), g = all.getContext('2d');
        [all.width, all.height] = [800, numbers.length / 2 * HIGH]; g.imageSmoothingQuality = 'high';
        numbers.forEach((n, i) => g.drawImage(strip('${name}', n, { size: SIZE, hasFloor: false, isStill: true }), i % 2 * 400 + 30, Math.floor(i / 2) * HIGH + i % 2 * 80, SIZE, SIZE));
        return all.toDataURL('image/webp', 0.7);`);
    close();
    const bytes = Buffer.from(picture.split(',')[1], 'base64');
    writeFileSync(new URL(name + '.webp', folder), bytes);
    return `${name} ${Math.round(bytes.length / 1024)} KB`;
}

console.log((await Promise.all([draw('man', 9782), draw('woman', 9783)])).join(', '));
const now = marks();
writeFileSync(new URL('made-of.txt', folder), written([...now].filter(([key]) => ON_THE_BACKDROP.includes(Number(key.split('-')[1])))));
process.exit(0);
