import { COURSEWORK_TOTAL, FINAL_EXAM_MAX } from './defaults.js';

export const round2 = (n) => Math.round(n * 100) / 100;

/** تحويل قيمة مدخلة إلى رقم أو null (لم تُرصد). يدعم الأرقام العربية والفاصلة العشرية. */
export function parseScore(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : NaN;
  let s = String(v).trim();
  if (!s || s === '-' || s === '—') return null;
  s = s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٫,]/g, '.')
    .replace(/\s+/g, '');
  if (s === '½') return 0.5;
  if (!/^-?\d+(\.\d+)?$/.test(s)) return NaN;
  return Number(s);
}

export function toolsTotal(tools) {
  return round2(tools.reduce((a, t) => a + Number(t.max || 0), 0));
}

/** الحسابات الأساسية لنتيجة الطالبة. */
export function computeResult(student, tools) {
  const items = tools.map((t) => {
    const raw = student[t.key];
    const score = raw === null || raw === undefined || raw === '' ? null : Number(raw);
    return {
      key: t.key, label: t.label, max: Number(t.max),
      score: score === null || Number.isNaN(score) ? null : score,
      full: score !== null && score >= Number(t.max),
    };
  });
  const complete = items.every((i) => i.score !== null);
  const total = round2(items.reduce((a, i) => a + (i.score || 0), 0));
  const out = {
    items, complete, recordedTotal: total,
    courseworkMax: COURSEWORK_TOTAL, finalMax: FINAL_EXAM_MAX,
    total: null, percent: null, lost: null, maxPossible: null,
  };
  if (complete) {
    out.total = total;
    out.percent = round2((total / COURSEWORK_TOTAL) * 100);
    out.lost = round2(COURSEWORK_TOTAL - total);
    out.maxPossible = round2(total + FINAL_EXAM_MAX);
  }
  return out;
}

/** اختيار شريحة الرسالة وفق مجموع أعمال الفصل. */
export function pickTier(total, tiers) {
  const sorted = [...tiers].sort((a, b) => b.min - a.min);
  return sorted.find((t) => total >= t.min) || sorted[sorted.length - 1];
}

export function fillName(text, name) {
  return String(text || '').replaceAll('{name}', name || '').replaceAll('[الاسم]', name || '');
}

/** مستوى الاحتفال. */
export function celebrationLevel(total) {
  if (total == null) return 'bloom';
  if (total >= COURSEWORK_TOTAL) return 'crown';
  if (total >= 36) return 'medal';
  if (total >= 32) return 'bouquet';
  return 'bloom';
}

/** حاسبة الطموح: الدرجة المطلوبة في النهائي. */
export function requiredForTarget(total, target) {
  const maxPossible = round2(total + FINAL_EXAM_MAX);
  if (target > maxPossible) return { kind: 'over', maxPossible };
  const need = round2(target - total);
  if (need <= 0) return { kind: 'achieved', need: 0, maxPossible };
  return { kind: 'need', need, maxPossible, ratio: need / FINAL_EXAM_MAX };
}

/** بناء النتيجة الكاملة التي تُرسل لواجهة الطالبة (سجل واحد فقط). */
export function buildStudentPayload(student, settings) {
  const r = computeResult(student, settings.tools);
  let message;
  if (student.custom_message && String(student.custom_message).trim()) {
    message = fillName(student.custom_message, student.first_name);
  } else if (r.complete) {
    message = fillName(pickTier(r.total, settings.messageTiers).text, student.first_name);
  } else {
    message = fillName(settings.incompleteMessage, student.first_name);
  }
  return {
    firstName: student.first_name,
    fullName: student.full_name,
    section: student.section,
    ...r,
    celebration: r.complete ? celebrationLevel(r.total) : 'bloom',
    message,
  };
}
