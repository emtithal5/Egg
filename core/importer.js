// التحقق من بيانات الاستيراد (Excel / CSV) قبل اعتمادها.
import { splitFullName, composeFullName, normalizeArabic, firstNameKey, nameKeys } from './names.js';
import { parseScore, round2 } from './grades.js';
import { TOOL_KEYS } from './defaults.js';

// أسماء الأعمدة المقبولة (عربي/إنجليزي) لكل حقل
export const COLUMN_ALIASES = {
  id: ['المعرف', 'معرف داخلي', 'المعرف الداخلي', 'معرّف داخلي للطالبة', 'معرف داخلي للطالبة', 'id', 'student_id'],
  full_name: ['الاسم الكامل', 'اسم الطالبة', 'اسم الطالب', 'الاسم', 'full_name', 'name'],
  first_name: ['الاسم الأول', 'first_name'],
  father_name: ['اسم الأب', 'الأب', 'father_name'],
  grandfather_name: ['اسم الجد', 'الجد', 'grandfather_name'],
  tribe: ['القبيلة', 'tribe'],
  section: ['الصف والشعبة', 'الشعبة', 'الصف', 'section', 'class'],
  quiz1: ['الاختبار القصير الأول', 'القصير الأول', 'الاختبار الأول', 'quiz1'],
  quiz2: ['الاختبار القصير الثاني', 'القصير الثاني', 'الاختبار الثاني', 'quiz2'],
  practical: ['الاختبار العملي', 'العملي', 'practical'],
  oral: ['التقويم الشفوي', 'الحوار الشفوي', 'الشفوي', 'oral'],
  homework: ['الواجب المنزلي', 'الواجب', 'homework'],
  custom_message: ['رسالة تعزيز خاصة', 'رسالة تعزيز خاصة بالطالبة', 'رسالة خاصة', 'custom_message'],
};

export const TEMPLATE_HEADERS = [
  ['id', 'معرّف داخلي للطالبة'],
  ['full_name', 'الاسم الكامل'],
  ['first_name', 'الاسم الأول'],
  ['father_name', 'اسم الأب'],
  ['grandfather_name', 'اسم الجد'],
  ['tribe', 'القبيلة'],
  ['section', 'الصف والشعبة'],
  ['quiz1', 'الاختبار القصير الأول'],
  ['quiz2', 'الاختبار القصير الثاني'],
  ['practical', 'الاختبار العملي'],
  ['oral', 'التقويم الشفوي'],
  ['homework', 'الواجب المنزلي'],
  ['custom_message', 'رسالة تعزيز خاصة بالطالبة (اختياري)'],
];

const normHeader = (h) => normalizeArabic(String(h || '').replace(/\(.*?\)/g, '')).replace(/\s+/g, ' ');

/** تحديد الحقل المقابل لكل عمود من عناوين الملف. */
export function mapHeaders(headers) {
  const map = {};
  headers.forEach((h, idx) => {
    const n = normHeader(h);
    if (!n) return;
    for (const [field, aliases] of Object.entries(COLUMN_ALIASES)) {
      if (map[field] !== undefined) continue;
      if (aliases.some((a) => normHeader(a) === n)) { map[field] = idx; return; }
    }
    // مطابقة جزئية احتياطية
    for (const [field, aliases] of Object.entries(COLUMN_ALIASES)) {
      if (map[field] !== undefined) continue;
      if (aliases.some((a) => { const x = normHeader(a); return x.length > 3 && n.includes(x); })) { map[field] = idx; return; }
    }
  });
  return map;
}

/** تحويل صفوف خام (مصفوفة عناوين + مصفوفات قيم) إلى سجلات. */
export function rowsToRecords(headers, rows) {
  const map = mapHeaders(headers);
  return rows
    .map((r) => {
      const rec = {};
      for (const [field, idx] of Object.entries(map)) rec[field] = r[idx];
      return rec;
    })
    .filter((rec) => Object.values(rec).some((v) => v !== null && v !== undefined && String(v).trim() !== ''));
}

const str = (v) => (v === null || v === undefined ? '' : String(v).replace(/\s+/g, ' ').trim());

export function studentIdentity(s) {
  return nameKeys(s.full_name || composeFullName(s)).join(' ') + '|' + normalizeArabic(s.section || '');
}

/**
 * التحقق من السجلات ومقارنتها بالبيانات الحالية.
 * @returns { rows: [...], summary }
 */
export function validateImport(records, tools, existing = []) {
  const maxByKey = Object.fromEntries(tools.map((t) => [t.key, Number(t.max)]));
  const byId = new Map(existing.map((s) => [String(s.id), s]));
  const byIdentity = new Map(existing.map((s) => [studentIdentity(s), s]));
  const seen = new Map();
  const rows = records.map((rec, i) => {
    const errors = [];
    const warnings = [];
    const out = { _row: i + 2 };
    out.id = str(rec.id);
    out.full_name = str(rec.full_name);
    const auto = splitFullName(out.full_name);
    out.first_name = str(rec.first_name) || auto.first_name;
    out.father_name = str(rec.father_name) || auto.father_name;
    out.grandfather_name = str(rec.grandfather_name) || auto.grandfather_name;
    out.tribe = str(rec.tribe) || auto.tribe;
    if (!out.full_name) out.full_name = composeFullName(out);
    out.section = str(rec.section);
    out.custom_message = str(rec.custom_message);
    out.autoSplit = !str(rec.first_name) && !!out.full_name;
    if (!out.first_name) errors.push('الاسم الأول مفقود');
    if (!out.section) warnings.push('الشعبة غير محددة');
    for (const key of TOOL_KEYS) {
      const v = parseScore(rec[key]);
      if (Number.isNaN(v)) { errors.push(`قيمة غير صالحة في «${tools.find((t) => t.key === key)?.label}»`); out[key] = null; continue; }
      if (v !== null && v < 0) errors.push(`درجة سالبة في «${tools.find((t) => t.key === key)?.label}»`);
      if (v !== null && v > maxByKey[key]) errors.push(`«${tools.find((t) => t.key === key)?.label}» تتجاوز الحد الأعلى (${maxByKey[key]})`);
      out[key] = v === null ? null : round2(v);
    }
    if (TOOL_KEYS.some((k) => out[k] === null)) warnings.push('بعض الدرجات لم تُرصد بعد');
    const ident = studentIdentity(out);
    if (seen.has(ident)) errors.push(`سجل مكرر (نفس الاسم والشعبة في الصف ${seen.get(ident)})`);
    else seen.set(ident, out._row);
    const match = (out.id && byId.get(out.id)) || byIdentity.get(ident);
    out.action = match ? 'update' : 'new';
    if (match) out.id = match.id;
    out.errors = errors;
    out.warnings = warnings;
    return out;
  });
  // أسماء أولى متشابهة
  const firstCount = new Map();
  const all = [...existing.filter((e) => !rows.some((r) => r.id && r.id === e.id)), ...rows];
  for (const s of all) firstCount.set(firstNameKey(s.first_name), (firstCount.get(firstNameKey(s.first_name)) || 0) + 1);
  for (const r of rows) {
    const c = firstCount.get(firstNameKey(r.first_name)) || 0;
    if (c > 1) r.warnings.push(`الاسم الأول مشترك مع ${c - 1} طالبة أخرى (ستُطلب القبيلة أو اسم الأب عند البحث)`);
  }
  const summary = {
    total: rows.length,
    new: rows.filter((r) => r.action === 'new').length,
    update: rows.filter((r) => r.action === 'update').length,
    errors: rows.filter((r) => r.errors.length).length,
    warnings: rows.filter((r) => r.warnings.length).length,
  };
  return { rows, summary };
}
