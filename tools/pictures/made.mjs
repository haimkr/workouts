// What the small pictures are made of: a mark that changes with the figure and its movements.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export const made = () => ['space3d', 'moves3d', 'body3d', 'woman3d', 'look3d', 'view3d']
    .reduce((hash, name) => hash.update(readFileSync(new URL(`../../page/${name}.js`, import.meta.url), 'utf8').replaceAll('\r\n', '\n')), createHash('sha256')).digest('hex').slice(0, 16);
