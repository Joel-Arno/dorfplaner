// Testserver: node lokal.mjs  ->  http://localhost:8787
// Liefert den Ordner docs/ aus.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const pub = join(fileURLToPath(new URL('.', import.meta.url)), 'docs');
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
http.createServer(async (q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://localhost').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = normalize(join(pub, p)); if (!f.startsWith(pub + sep)) return r.writeHead(403).end();
  try { const d = await readFile(f); r.writeHead(200, { 'content-type': TYP[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d); } catch { r.writeHead(404).end(); }
}).listen(8787, '127.0.0.1', () => console.log('Dorfplaner läuft auf http://localhost:8787'));
