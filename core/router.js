// موجّه واجهة البرمجة (API) — مستقل عن بيئة التشغيل (Node / Vercel / المتصفح للمعاينة).
import { mergeSettings, publicSettings, TOOL_KEYS, COURSEWORK_TOTAL } from './defaults.js';
import { buildStudentPayload, computeResult, round2, parseScore, toolsTotal } from './grades.js';
import { findStudent, isVisible } from './search.js';
import { validateImport } from './importer.js';
import { computeStats } from './stats.js';
import { splitFullName, composeFullName } from './names.js';
import { createSession, verifySession, verifyPassword, hashPassword, safeEqual, randomToken, hmac } from './auth.js';

const COOKIE = 'hasad_admin';
const json = (status, body, headers = {}) => ({ status, body, headers: { 'Cache-Control': 'no-store', ...headers } });
const str = (v, n = 300) => String(v ?? '').slice(0, n).trim();

function parseCookies(h = '') {
  return Object.fromEntries(String(h).split(';').map((p) => p.trim().split('=')).filter((p) => p[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join('='))]));
}

export function createRouter({ getStore, env = {} }) {
  async function ctx() {
    const store = await getStore();
    const settings = mergeSettings(await store.getSettings());
    return { store, settings };
  }

  async function sessionSecret(store) {
    if (env.SESSION_SECRET) return env.SESSION_SECRET;
    let s = await store.getMeta('session_secret');
    if (!s) { s = randomToken(32); await store.setMeta('session_secret', s); }
    return s;
  }

  async function ipKey(store, req) {
    const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.headers['x-real-ip'] || req.ip || 'unknown';
    return (await hmac(await sessionSecret(store), ip)).slice(0, 22);
  }

  async function requireAdmin(store, req) {
    const cookies = parseCookies(req.headers.cookie);
    const bearer = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    const token = cookies[COOKIE] || bearer;
    return verifySession(await sessionSecret(store), token);
  }

  async function checkCredentials(store, username, password) {
    const expectedUser = env.ADMIN_USERNAME || 'teacher';
    if (!safeEqual(username, expectedUser)) return false;
    const dbHash = await store.getMeta('admin_password_hash');
    if (dbHash) return verifyPassword(password, dbHash);
    if (env.ADMIN_PASSWORD_HASH) return verifyPassword(password, env.ADMIN_PASSWORD_HASH);
    if (env.ADMIN_PASSWORD) return safeEqual(password, env.ADMIN_PASSWORD);
    return false;
  }

  function sanitizeStudent(input, existing) {
    const s = { ...(existing || {}) };
    for (const f of ['full_name', 'first_name', 'father_name', 'grandfather_name', 'tribe', 'section']) if (input[f] !== undefined) s[f] = str(input[f], 200);
    if (input.custom_message !== undefined) s.custom_message = str(input.custom_message, 2000);
    if (input.hidden !== undefined) s.hidden = !!input.hidden;
    for (const k of TOOL_KEYS) if (input[k] !== undefined) s[k] = parseScore(input[k]);
    if (!s.first_name && s.full_name) Object.assign(s, Object.fromEntries(Object.entries(splitFullName(s.full_name)).filter(([k]) => !s[k])));
    if (!s.full_name) s.full_name = composeFullName(s);
    s.id = str(input.id || s.id || 'S' + randomToken(6), 60);
    return s;
  }

  function validateScores(s, tools) {
    const errs = [];
    for (const t of tools) {
      const v = s[t.key];
      if (Number.isNaN(v)) errs.push(`قيمة غير صالحة في «${t.label}»`);
      else if (v !== null && v !== undefined && (v < 0 || v > t.max)) errs.push(`«${t.label}» يجب أن تكون بين ٠ و ${new Intl.NumberFormat('ar-u-nu-arab').format(t.max)}`);
    }
    if (!s.first_name) errs.push('الاسم الأول مطلوب');
    return errs;
  }

  const withTotals = (s, settings) => {
    const r = computeResult(s, settings.tools);
    return { ...s, total: r.total, recordedTotal: r.recordedTotal, complete: r.complete, percent: r.percent, maxPossible: r.maxPossible, visible: isVisible(s, settings) };
  };

  const routes = {
    // ───────── عامة ─────────
    'GET settings': async () => {
      const { settings } = await ctx();
      return json(200, { settings: publicSettings(settings), open: settings.published || settings.publishedSections.length > 0 });
    },

    'POST search': async (req) => {
      const { store, settings } = await ctx();
      if (settings.accessMode === 'link') return json(200, { status: 'link_only' });
      const rl = await store.rateHit('search:' + (await ipKey(store, req)), 30, 10 * 60 * 1000);
      if (!rl.allowed) return json(429, { status: 'rate_limited' });
      if (!settings.published && !settings.publishedSections.length) return json(200, { status: 'closed', message: settings.closedMessage });
      const b = req.body || {};
      const q = { first: str(b.first, 80), extra: str(b.extra, 120), full: str(b.full, 200), section: str(b.section, 40) };
      const students = await store.listStudents();
      const r = findStudent(students, q);
      if (r.status !== 'found') return json(200, { status: r.status, step: r.step, sections: r.sections });
      if (!isVisible(r.student, settings)) return json(200, { status: 'closed', message: settings.closedMessage });
      return json(200, { status: 'found', result: buildStudentPayload(r.student, settings) });
    },

    'GET result': async (req) => {
      const { store, settings } = await ctx();
      if (settings.accessMode === 'name') return json(403, { status: 'links_disabled' });
      const rl = await store.rateHit('link:' + (await ipKey(store, req)), 40, 10 * 60 * 1000);
      if (!rl.allowed) return json(429, { status: 'rate_limited' });
      const t = str(req.query.t, 64);
      const s = t.length >= 16 ? await store.getStudentByToken(t) : null;
      if (!s) return json(404, { status: 'not_found' });
      if (!isVisible(s, settings)) return json(200, { status: 'closed', message: settings.closedMessage });
      return json(200, { status: 'found', result: buildStudentPayload(s, settings) });
    },

    // ───────── المعلمة ─────────
    'POST admin/login': async (req) => {
      const { store } = await ctx();
      const rl = await store.rateHit('login:' + (await ipKey(store, req)), 8, 15 * 60 * 1000);
      if (!rl.allowed) return json(429, { error: 'محاولات كثيرة، حاولي بعد ربع ساعة.' });
      const hasPassword = (await store.getMeta('admin_password_hash')) || env.ADMIN_PASSWORD_HASH || env.ADMIN_PASSWORD;
      if (!hasPassword) return json(503, { error: 'لم يتم إعداد حساب المعلمة بعد. أضيفي ADMIN_PASSWORD في إعدادات الخادم.' });
      const { username, password } = req.body || {};
      if (!(await checkCredentials(store, str(username, 80), String(password || '')))) return json(401, { error: 'اسم المستخدم أو كلمة المرور غير صحيحة.' });
      const token = await createSession(await sessionSecret(store), str(username, 80));
      const secure = env.NODE_ENV === 'production' ? '; Secure' : '';
      return json(200, { ok: true, token }, { 'Set-Cookie': `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800${secure}` });
    },

    'POST admin/logout': async () => json(200, { ok: true }, { 'Set-Cookie': `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0` }),
  };

  const adminRoutes = {
    'GET admin/me': async (_req, { user }) => json(200, { user }),

    'GET admin/students': async (_req, { store, settings }) =>
      json(200, { students: (await store.listStudents()).map((s) => withTotals(s, settings)) }),

    'POST admin/students': async (req, { store, settings }) => {
      const b = req.body || {};
      const existing = b.id ? await store.getStudent(b.id) : null;
      if (b.isNew && existing) return json(400, { error: 'المعرّف مستخدم لطالبة أخرى.' });
      const s = sanitizeStudent(b, existing);
      const errs = validateScores(s, settings.tools);
      if (errs.length) return json(400, { error: errs.join('، ') });
      const [saved] = await store.upsertMany([s]);
      return json(200, { student: withTotals(saved, settings) });
    },

    'POST admin/students/delete': async (req, { store }) => {
      await store.deleteStudent(str(req.body?.id, 60));
      return json(200, { ok: true });
    },

    'POST admin/students/regenerate-link': async (req, { store, settings }) => {
      const s = await store.getStudent(str(req.body?.id, 60));
      if (!s) return json(404, { error: 'الطالبة غير موجودة' });
      const [saved] = await store.upsertMany([{ ...s, link_token: randomToken() }]);
      return json(200, { student: withTotals(saved, settings) });
    },

    'POST admin/students/bulk': async (req, { store, settings }) => {
      const { ids = [], hidden } = req.body || {};
      const all = await store.listStudents();
      const sel = all.filter((s) => ids.includes(s.id)).map((s) => ({ ...s, hidden: !!hidden }));
      await store.upsertMany(sel);
      return json(200, { ok: true, count: sel.length });
    },

    'GET admin/preview': async (req, { store, settings }) => {
      const s = await store.getStudent(str(req.query.id, 60));
      if (!s) return json(404, { error: 'الطالبة غير موجودة' });
      return json(200, { status: 'found', result: buildStudentPayload(s, settings), visible: isVisible(s, settings) });
    },

    'POST admin/import/preview': async (req, { store, settings }) => {
      const records = Array.isArray(req.body?.records) ? req.body.records.slice(0, 2000) : [];
      return json(200, validateImport(records, settings.tools, await store.listStudents()));
    },

    'POST admin/import/commit': async (req, { store, settings }) => {
      const records = Array.isArray(req.body?.rows) ? req.body.rows.slice(0, 2000) : [];
      const replaceAll = !!req.body?.replaceAll;
      const existing = replaceAll ? [] : await store.listStudents();
      const v = validateImport(records, settings.tools, existing);
      const bad = v.rows.filter((r) => r.errors.length);
      if (bad.length) return json(400, { error: `يوجد ${bad.length} صف يحتوي على أخطاء. صحّحيها أولًا.`, rows: v.rows });
      const list = v.rows.map((r) => {
        const old = existing.find((e) => e.id === r.id);
        return sanitizeStudent({ ...r, id: r.id || undefined, hidden: old ? old.hidden : false }, old);
      });
      const saved = await store.upsertMany(list, { replaceAll });
      return json(200, { ok: true, saved: saved.length, summary: v.summary });
    },

    'GET admin/settings': async (_req, { settings }) => json(200, { settings }),

    'POST admin/settings': async (req, { store, settings }) => {
      const b = req.body || {};
      const next = mergeSettings({ ...settings, ...b, theme: { ...settings.theme, ...(b.theme || {}) } });
      next.tools = next.tools.map((t) => ({ ...t, label: str(t.label, 80) || t.label, max: round2(Number(t.max)) }));
      if (next.tools.some((t) => !(t.max > 0))) return json(400, { error: 'كل أداة تقويم يجب أن تكون درجتها أكبر من صفر.' });
      if (toolsTotal(next.tools) !== COURSEWORK_TOTAL) return json(400, { error: `مجموع درجات أدوات التقويم يجب أن يساوي ${COURSEWORK_TOTAL} (الحالي: ${toolsTotal(next.tools)}).` });
      if (!['name', 'link', 'both'].includes(next.accessMode)) next.accessMode = 'both';
      next.messageTiers = (next.messageTiers || []).map((t) => ({ min: Math.max(0, Math.min(40, Number(t.min) || 0)), text: str(t.text, 2000) })).filter((t) => t.text);
      if (!next.messageTiers.some((t) => t.min === 0)) return json(400, { error: 'يجب أن تبدأ إحدى شرائح الرسائل من الصفر.' });
      next.inactivitySeconds = Math.max(30, Math.min(900, Number(next.inactivitySeconds) || 120));
      for (const [k, v] of Object.entries(next.theme)) if (!/^#[0-9a-fA-F]{6}$/.test(v)) next.theme[k] = settings.theme[k];
      // التحقق من عدم وجود درجات تتجاوز الحدود الجديدة
      const students = await store.listStudents();
      const over = students.filter((s) => next.tools.some((t) => s[t.key] !== null && s[t.key] > t.max));
      if (over.length) return json(400, { error: `لا يمكن تقليل الحد الأعلى: ${over.length} طالبة لديها درجات أعلى من الحد الجديد.` });
      await store.saveSettings(next);
      return json(200, { settings: next });
    },

    'POST admin/password': async (req, { store }) => {
      const { current, next } = req.body || {};
      if (!(await checkCredentials(store, env.ADMIN_USERNAME || 'teacher', String(current || '')))) return json(400, { error: 'كلمة المرور الحالية غير صحيحة.' });
      if (String(next || '').length < 8) return json(400, { error: 'كلمة المرور الجديدة يجب ألا تقل عن ٨ أحرف.' });
      await store.setMeta('admin_password_hash', await hashPassword(String(next)));
      return json(200, { ok: true });
    },

    'GET admin/stats': async (_req, { store, settings }) => json(200, { stats: computeStats(await store.listStudents(), settings) }),

    'GET admin/backup': async (_req, { store, settings }) =>
      json(200, { app: 'hasad-jehdi', version: 1, exportedAt: new Date().toISOString(), settings, students: await store.listStudents() }),

    'POST admin/restore': async (req, { store }) => {
      const b = req.body || {};
      if (b.app !== 'hasad-jehdi' || !Array.isArray(b.students)) return json(400, { error: 'ملف النسخة الاحتياطية غير صالح.' });
      if (b.settings) await store.saveSettings(mergeSettings(b.settings));
      await store.upsertMany(b.students.map((s) => ({ ...s })), { replaceAll: true });
      return json(200, { ok: true, count: b.students.length });
    },
  };

  return async function handle(req) {
    const path = String(req.path || '').replace(/^\/?(api\/)?/, '').replace(/\/$/, '');
    const key = `${req.method} ${path}`;
    try {
      if (routes[key]) return await routes[key](req);
      if (adminRoutes[key]) {
        const { store, settings } = await ctx();
        const user = await requireAdmin(store, req);
        if (!user) return json(401, { error: 'يلزم تسجيل الدخول.' });
        return await adminRoutes[key](req, { store, settings, user });
      }
      return json(404, { error: 'غير موجود' });
    } catch (e) {
      console.error('[api]', key, e);
      return json(500, { error: 'حدث خطأ غير متوقع في الخادم.' });
    }
  };
}
