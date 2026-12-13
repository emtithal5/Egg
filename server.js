// خادم Node مستقل: يقدّم الواجهة المبنية (dist) وواجهة البرمجة /api.
// مناسب للتشغيل المحلي أو للنشر على Render / Railway / أي خادم Node.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRouter } from './core/router.js';
import { getStore } from './core/store.js';
import { loadEnv } from './core/env.js';

loadEnv();
const root = fileURLToPath(new URL('./dist', import.meta.url));
const handle = createRouter({ getStore, env: process.env });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json', '.ico': 'image/x-icon', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '.webmanifest': 'application/manifest+json' };
const SECURITY = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'SAMEORIGIN' };

async function readBody(req) {
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 6 * 1024 * 1024) throw new Error('too large'); chunks.push(c); }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname.startsWith('/api/')) {
      const body = ['POST', 'PUT'].includes(req.method) ? await readBody(req) : {};
      const out = await handle({ method: req.method, path: url.pathname, query: Object.fromEntries(url.searchParams), body, headers: req.headers, ip: req.socket.remoteAddress });
      res.writeHead(out.status, { 'Content-Type': 'application/json; charset=utf-8', ...SECURITY, ...out.headers });
      return res.end(JSON.stringify(out.body));
    }
    let file = normalize(join(root, decodeURIComponent(url.pathname)));
    if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
    let st = await stat(file).catch(() => null);
    if (!st || st.isDirectory()) { file = join(root, 'index.html'); st = await stat(file).catch(() => null); }
    if (!st) { res.writeHead(404); return res.end('شغّلي npm run build أولًا'); }
    const ext = extname(file);
    res.writeHead(200, { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': file.includes('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache', ...SECURITY });
    res.end(await readFile(file));
  } catch (e) {
    console.error(e);
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'طلب غير صالح' }));
  }
});

const port = Number(process.env.PORT || 8787);
server.listen(port, () => console.log(`حصاد جهدي يعمل على http://localhost:${port}`));
