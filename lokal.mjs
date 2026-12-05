// Testserver: node lokal.mjs  ->  http://localhost:8787
// Liefert docs/ aus und bildet unter /gh-api die benutzten GitHub-Aufrufe nach (Name "test", Token "test-token").
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const pub = join(fileURLToPath(new URL('.', import.meta.url)), 'docs');
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
let datei = null, konflikte = 0; // { content, sha }
const warte = ms => new Promise(r => setTimeout(r, ms));
async function github(q, r, pfad, text) {
  const json = (code, d) => { r.writeHead(code, { 'content-type': 'application/json' }); r.end(JSON.stringify(d)); };
  if (pfad === '/_stand') return json(200, { datei, konflikte });
  if (q.headers.authorization !== 'Bearer test-token') return json(401, {});
  const m = pfad.match(/^\/repos\/test\/(dorfplaner-daten|offen)(\/contents\/stand\.json)?$/);
  if (!m) return json(404, {});
  if (!m[2]) return json(200, { private: m[1] !== 'offen' });
  if (q.method === 'GET') { await warte(100); return datei ? json(200, datei) : json(404, {}); }
  if (q.method !== 'PUT') return json(405, {});
  await warte(150);
  const b = JSON.parse(text);
  if (!b.message || !b.content) return json(422, {});
  if (datei && b.sha !== datei.sha) { konflikte++; return json(409, {}); }
  datei = { content: b.content, sha: createHash('sha1').update(b.content).digest('hex') };
  json(200, {});
}
http.createServer(async (q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://localhost').pathname);
  if (p.startsWith('/gh-api/')) { let t = ''; for await (const x of q) { t += x; if (t.length > 1e6) return r.writeHead(413).end(); } return github(q, r, p.slice(7), t).catch(() => r.writeHead(500).end()); }
  if (p.endsWith('/')) p += 'index.html';
  const f = normalize(join(pub, p)); if (!f.startsWith(pub + sep)) return r.writeHead(403).end();
  try { const d = await readFile(f); r.writeHead(200, { 'content-type': TYP[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d); } catch { r.writeHead(404).end(); }
}).listen(8787, '127.0.0.1', () => console.log('Dorfplaner läuft auf http://localhost:8787'));
