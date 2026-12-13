// مخزن بيانات في الذاكرة (للمعاينة التجريبية) — ويُستخدم أساسًا لمخزن الملف المحلي.
import { randomToken } from './auth.js';

export const STUDENT_FIELDS = ['id', 'full_name', 'first_name', 'father_name', 'grandfather_name', 'tribe', 'section',
  'quiz1', 'quiz2', 'practical', 'oral', 'homework', 'custom_message', 'hidden', 'link_token', 'created_at', 'updated_at'];

export function cleanStudent(s) {
  const o = {};
  for (const f of STUDENT_FIELDS) o[f] = s[f] === undefined ? null : s[f];
  o.hidden = !!o.hidden;
  return o;
}

export function createMemoryStore(initial = {}, onChange = () => {}) {
  const state = {
    students: (initial.students || []).map(cleanStudent),
    settings: initial.settings || null,
    meta: initial.meta || {},
    rate: new Map(),
  };
  const save = () => onChange({ students: state.students, settings: state.settings, meta: state.meta });
  return {
    kind: 'memory',
    async init() {},
    async listStudents() { return state.students.map((s) => ({ ...s })); },
    async getStudent(id) { const s = state.students.find((x) => String(x.id) === String(id)); return s ? { ...s } : null; },
    async getStudentByToken(t) { const s = state.students.find((x) => x.link_token && x.link_token === t); return s ? { ...s } : null; },
    async upsertMany(list, { replaceAll = false } = {}) {
      const now = new Date().toISOString();
      if (replaceAll) state.students = [];
      const out = [];
      for (const s0 of list) {
        const idx = state.students.findIndex((x) => String(x.id) === String(s0.id));
        if (idx >= 0) {
          const merged = cleanStudent({ ...state.students[idx], ...s0, link_token: s0.link_token || state.students[idx].link_token, created_at: state.students[idx].created_at, updated_at: now });
          state.students[idx] = merged; out.push(merged);
        } else {
          const rec = cleanStudent({ ...s0, link_token: s0.link_token || randomToken(), created_at: now, updated_at: now });
          state.students.push(rec); out.push(rec);
        }
      }
      save();
      return out;
    },
    async deleteStudent(id) { state.students = state.students.filter((x) => String(x.id) !== String(id)); save(); },
    async deleteAll() { state.students = []; save(); },
    async getSettings() { return state.settings; },
    async saveSettings(obj) { state.settings = obj; save(); },
    async getMeta(k) { return state.meta[k] ?? null; },
    async setMeta(k, v) { state.meta[k] = v; save(); },
    async rateHit(key, limit, windowMs) {
      const now = Date.now();
      const r = state.rate.get(key);
      if (!r || now - r.start > windowMs) { state.rate.set(key, { start: now, count: 1 }); return { allowed: true }; }
      r.count++;
      return { allowed: r.count <= limit };
    },
  };
}
