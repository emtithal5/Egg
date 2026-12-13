// دالة Vercel الوحيدة: جميع مسارات /api/* تُوجَّه إليها عبر vercel.json
import { createRouter } from '../core/router.js';
import { getStore } from '../core/store.js';

const handle = createRouter({ getStore, env: process.env });

export default async function handler(req, res) {
  const url = new URL(req.url, 'http://x');
  const route = url.searchParams.get('route') || url.pathname.replace(/^\/api\/?/, '');
  url.searchParams.delete('route');
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const out = await handle({ method: req.method, path: route, query: Object.fromEntries(url.searchParams), body: body || {}, headers: req.headers, ip: req.socket?.remoteAddress });
  res.status(out.status);
  for (const [k, v] of Object.entries({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', ...out.headers })) res.setHeader(k, v);
  res.json(out.body);
}

export const config = { api: { bodyParser: { sizeLimit: '4mb' } } };
