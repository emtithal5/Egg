// مخزن PostgreSQL (Supabase أو أي قاعدة Postgres). الجداول داخل مخطط خاص «hasad»
// ومفعّل عليها RLS، فلا يمكن الوصول إليها عبر واجهات Supabase العامة.
import { randomToken } from './auth.js';
import { cleanStudent } from './store-memory.js';

export const SCHEMA_SQL = `
CREATE SCHEMA IF NOT EXISTS hasad;
CREATE TABLE IF NOT EXISTS hasad.students (
  id text PRIMARY KEY,
  full_name text NOT NULL DEFAULT '',
  first_name text NOT NULL DEFAULT '',
  father_name text DEFAULT '',
  grandfather_name text DEFAULT '',
  tribe text DEFAULT '',
  section text DEFAULT '',
  quiz1 numeric(5,2), quiz2 numeric(5,2), practical numeric(5,2), oral numeric(5,2), homework numeric(5,2),
  custom_message text DEFAULT '',
  hidden boolean NOT NULL DEFAULT false,
  link_token text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS hasad.kv (key text PRIMARY KEY, value jsonb, updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS hasad.rate_limits (key text PRIMARY KEY, count integer NOT NULL, window_start timestamptz NOT NULL);
ALTER TABLE hasad.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE hasad.kv ENABLE ROW LEVEL SECURITY;
ALTER TABLE hasad.rate_limits ENABLE ROW LEVEL SECURITY;
`;

const NUM = ['quiz1', 'quiz2', 'practical', 'oral', 'homework'];
function fromRow(r) {
  const o = cleanStudent(r);
  for (const k of NUM) o[k] = r[k] === null || r[k] === undefined ? null : Number(r[k]);
  o.created_at = r.created_at ? new Date(r.created_at).toISOString() : null;
  o.updated_at = r.updated_at ? new Date(r.updated_at).toISOString() : null;
  return o;
}

/** @param query دالة (sql, params) => Promise<{rows}> متوافقة مع pg و PGlite */
export function createPostgresStore(query, { exec } = {}) {
  let ready = null;
  const init = () => (ready ||= (exec ? exec(SCHEMA_SQL) : SCHEMA_SQL.split(';').map((s) => s.trim()).filter(Boolean).reduce((p, s) => p.then(() => query(s)), Promise.resolve())));
  const q = async (sql, params = []) => { await init(); return (await query(sql, params)).rows; };
  const cols = ['id', 'full_name', 'first_name', 'father_name', 'grandfather_name', 'tribe', 'section', ...NUM, 'custom_message', 'hidden'];
  return {
    kind: 'postgres',
    init,
    async listStudents() { return (await q('SELECT * FROM hasad.students ORDER BY section, full_name')).map(fromRow); },
    async getStudent(id) { const r = await q('SELECT * FROM hasad.students WHERE id = $1', [String(id)]); return r[0] ? fromRow(r[0]) : null; },
    async getStudentByToken(t) { const r = await q('SELECT * FROM hasad.students WHERE link_token = $1', [String(t)]); return r[0] ? fromRow(r[0]) : null; },
    async upsertMany(list, { replaceAll = false } = {}) {
      await init();
      await query('BEGIN');
      try {
        if (replaceAll) await query('DELETE FROM hasad.students');
        const out = [];
        for (const s of list) {
          const vals = cols.map((c) => (c === 'hidden' ? !!s[c] : s[c] ?? null));
          const placeholders = cols.map((_, i) => `$${i + 1}`).join(',');
          const updates = cols.filter((c) => c !== 'id').map((c) => `${c} = EXCLUDED.${c}`).join(', ');
          const r = await query(
            `INSERT INTO hasad.students (${cols.join(',')}, link_token) VALUES (${placeholders}, COALESCE($${cols.length + 1}, $${cols.length + 2}))
             ON CONFLICT (id) DO UPDATE SET ${updates}, link_token = COALESCE($${cols.length + 1}, hasad.students.link_token), updated_at = now() RETURNING *`,
            [...vals, s.link_token || null, randomToken()],
          );
          out.push(fromRow(r.rows[0]));
        }
        await query('COMMIT');
        return out;
      } catch (e) { await query('ROLLBACK'); throw e; }
    },
    async deleteStudent(id) { await q('DELETE FROM hasad.students WHERE id = $1', [String(id)]); },
    async deleteAll() { await q('DELETE FROM hasad.students'); },
    async getSettings() { const r = await q("SELECT value FROM hasad.kv WHERE key = 'settings'"); return r[0] ? r[0].value : null; },
    async saveSettings(obj) { await q("INSERT INTO hasad.kv (key, value) VALUES ('settings', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()", [JSON.stringify(obj)]); },
    async getMeta(k) { const r = await q('SELECT value FROM hasad.kv WHERE key = $1', ['meta:' + k]); return r[0] ? r[0].value : null; },
    async setMeta(k, v) { await q('INSERT INTO hasad.kv (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()', ['meta:' + k, JSON.stringify(v)]); },
    async rateHit(key, limit, windowMs) {
      const r = await q(
        `INSERT INTO hasad.rate_limits (key, count, window_start) VALUES ($1, 1, now())
         ON CONFLICT (key) DO UPDATE SET
           count = CASE WHEN hasad.rate_limits.window_start < now() - ($2::text || ' milliseconds')::interval THEN 1 ELSE hasad.rate_limits.count + 1 END,
           window_start = CASE WHEN hasad.rate_limits.window_start < now() - ($2::text || ' milliseconds')::interval THEN now() ELSE hasad.rate_limits.window_start END
         RETURNING count`,
        [key, String(windowMs)],
      );
      return { allowed: r[0].count <= limit };
    },
  };
}
