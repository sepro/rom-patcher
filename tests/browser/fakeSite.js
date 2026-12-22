import { createReadStream, existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { basename, extname, join, normalize } from 'node:path';

const SITE = new URL('../../docs/', import.meta.url).pathname;
// A subfolder, because that is where GitHub Pages puts project sites
const BASE = '/rom-patcher/';
const contentTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.wasm': 'application/wasm',
  '.png': 'image/png',
  '.json': 'application/json'
};

/**
 * Serves the finished site, but swaps the hacks for made-up ones. That lets the
 * whole journey run without real games, using the exact files visitors get.
 */
export function startFakeSite(fakeHacks) {
  const fakeFiles = new Map();
  for (const { files } of fakeHacks) {
    for (const [path, content] of Object.entries(files)) fakeFiles.set(basename(path), content);
  }
  const checksums = fakeHacks.flatMap(({ realChecksums, fakeChecksums }) =>
    realChecksums.map((real, index) => [real, fakeChecksums[index]])
  );

  const server = createServer((request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, 'http://site').pathname));
    const file = join(SITE, path.slice(BASE.length) || 'index.html');
    if (!path.startsWith(BASE) || !existsSync(file)) {
      response.writeHead(404).end();
      return;
    }
    response.setHeader('Content-Type', contentTypes[extname(file)] ?? 'application/octet-stream');

    const nameWithoutHash = basename(file).replace(/-[\w-]{8}(\.\w+)$/, '$1');
    if (fakeFiles.has(nameWithoutHash)) {
      response.end(fakeFiles.get(nameWithoutHash));
    } else if (nameWithoutHash === 'index.js') {
      const script = checksums.reduce((text, [real, fake]) => text.replaceAll(real, fake), readFileSync(file, 'utf8'));
      response.end(script);
    } else {
      createReadStream(file).pipe(response);
    }
  });

  return new Promise((resolve) => {
    server.listen(0, () => resolve({ url: `http://localhost:${server.address().port}${BASE}`, close: () => server.close() }));
  });
}
