// البحث الذكي عن الطالبة — يُنفّذ داخل الخادم فقط.
import { firstNameKey, nameKeys, normalizeArabic } from './names.js';

function studentKeys(s) {
  return nameKeys(s.full_name || [s.first_name, s.father_name, s.grandfather_name, s.tribe].join(' '));
}

/** هل كلمات الإدخال موجودة كلها ضمن اسم الطالبة (بعد الاسم الأول)؟ */
function matchesExtra(s, extraKeys) {
  const keys = studentKeys(s).slice(1);
  const pool = new Set([...keys, ...nameKeys(s.father_name), ...nameKeys(s.grandfather_name), ...nameKeys(s.tribe)]);
  return extraKeys.length > 0 && extraKeys.every((k) => pool.has(k));
}

/** هل الاسم الكامل المدخل يطابق تسلسل اسم الطالبة؟ */
function fullMatch(s, inputKeys) {
  const keys = studentKeys(s);
  if (!inputKeys.length || inputKeys[0] !== keys[0]) return { ok: false };
  let j = 0;
  for (const k of keys) if (k === inputKeys[j]) j++;
  const ok = j === inputKeys.length;
  const exact = ok && keys.length === inputKeys.length;
  // اشتراط القبيلة إن وُجدت
  const tribe = nameKeys(s.tribe);
  const hasTribe = !tribe.length || tribe.every((t) => inputKeys.includes(t));
  return { ok: ok && hasTribe, exact };
}

/**
 * @param students جميع السجلات (داخل الخادم فقط)
 * @param q { first, extra, full, section }
 * @returns { status, step?, student?, sections? }
 */
export function findStudent(students, q) {
  const first = firstNameKey(q.first || '');
  if (!first) return { status: 'invalid' };
  let cands = students.filter((s) => firstNameKey(s.first_name) === first);
  if (cands.length === 0) {
    // ربما كتبت الطالبة اسمها الأول مع القبيلة في خانة واحدة
    const parts = nameKeys(q.first);
    if (parts.length > 1) {
      const c2 = students.filter((s) => firstNameKey(s.first_name) === parts[0] && matchesExtra(s, parts.slice(1)));
      if (c2.length === 1) return { status: 'found', student: c2[0] };
      if (c2.length > 1) cands = c2;
    }
    if (cands.length === 0) return { status: 'not_found', step: 'first' };
  }
  if (cands.length === 1) return { status: 'found', student: cands[0] };

  // المرحلة الثانية: القبيلة أو اسم الأب والجد
  if (!normalizeArabic(q.extra)) return { status: 'need', step: 'extra' };
  const extraKeys = nameKeys(q.extra);
  cands = cands.filter((s) => matchesExtra(s, extraKeys));
  if (cands.length === 0) return { status: 'not_found', step: 'extra' };
  if (cands.length === 1) return { status: 'found', student: cands[0] };

  // المرحلة الثالثة: الاسم الكامل مع القبيلة
  if (!normalizeArabic(q.full)) return { status: 'need', step: 'full' };
  const fullKeys = nameKeys(q.full);
  const fm = cands.map((s) => ({ s, m: fullMatch(s, fullKeys) })).filter((x) => x.m.ok);
  if (fm.length === 0) return { status: 'not_found', step: 'full' };
  if (fm.length === 1) return { status: 'found', student: fm[0].s };
  const exact = fm.filter((x) => x.m.exact);
  cands = exact.length ? exact.map((x) => x.s) : fm.map((x) => x.s);
  if (cands.length === 1) return { status: 'found', student: cands[0] };

  // المرحلة الرابعة: الشعبة
  if (!q.section) {
    const sections = [...new Set(students.map((s) => s.section).filter(Boolean))].sort();
    return { status: 'need', step: 'section', sections };
  }
  cands = cands.filter((s) => String(s.section).trim() === String(q.section).trim());
  if (cands.length === 1) return { status: 'found', student: cands[0] };
  if (cands.length === 0) return { status: 'not_found', step: 'section' };
  return { status: 'ambiguous' };
}

/** هل نتيجة الطالبة منشورة؟ */
export function isVisible(student, settings) {
  if (student.hidden) return false;
  if (settings.published) return true;
  return (settings.publishedSections || []).includes(student.section);
}
