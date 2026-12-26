// Shows dist/ while developing. The real page is only files, and any host can give them.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

createServer(async (request, response) => {
    try {
        const path = normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
        const file = path.endsWith('/') || path.endsWith('\\') ? path + 'index.html' : path;
        const content = await readFile(join('dist', file));
        response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(content);
    } catch {
        response.writeHead(404).end();
    }
}).listen(5090, () => console.log('http://localhost:5090'));
