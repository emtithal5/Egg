// أدوات معالجة الأسماء العربية: التطبيع، التقسيم، ومفاتيح المطابقة.

const TASHKEEL = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g; // التشكيل + التطويل
const CONNECTORS = new Set(['بن', 'بنت', 'ابن', 'ابنه', 'ابنت']);
const PREFIX_JOIN = new Set(['عبد', 'ابو', 'ام']);

/** تطبيع عام للنص العربي: إزالة التشكيل وتوحيد الهمزات والمسافات. */
export function normalizeArabic(input) {
  if (input == null) return '';
  return String(input)
    .normalize('NFKC')
    .replace(TASHKEEL, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[​-‏‪-‮⁦-⁩]/g, '')
    .replace(/[^؀-ۿa-zA-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** مفتاح مطابقة للكلمة الواحدة: يتجاهل «ال» التعريف والتاء المربوطة (العطابية = العطابي). */
export function tokenKey(token) {
  let t = normalizeArabic(token).replace(/\s+/g, '');
  if (t.startsWith('ال') && t.length - 2 >= 3) t = t.slice(2);
  if (t.endsWith('ه') && t.length > 2) t = t.slice(0, -1);
  return t;
}

/** تحويل الاسم إلى كلمات مطبّعة مع دمج الأسماء المركبة (عبد الله، نور الهدى). */
export function nameTokens(input) {
  const raw = normalizeArabic(input).split(' ').filter(Boolean).filter((t) => !CONNECTORS.has(t));
  const out = [];
  for (let i = 0; i < raw.length; i++) {
    const t = raw[i];
    const next = raw[i + 1];
    if (PREFIX_JOIN.has(t) && next) {
      out.push(t + next);
      i++;
    } else if (t.startsWith('ال') && out.length && i < raw.length - 1 && out.length === 1 && raw.length > 3) {
      // كلمة تبدأ بـ«ال» بعد الاسم الأول مباشرة وليست الأخيرة: جزء من اسم مركّب (نور الهدى)
      out[out.length - 1] = out[out.length - 1] + t;
    } else {
      out.push(t);
    }
  }
  return out;
}

export function nameKeys(input) {
  return nameTokens(input).map(tokenKey);
}

/** مفتاح الاسم الأول: بلا مسافات (عبدالله = عبد الله). */
export function firstNameKey(input) {
  return tokenKey(normalizeArabic(input).replace(/\s+/g, ''));
}

/**
 * تقسيم الاسم الكامل تلقائيًا إلى: الأول، الأب، الجد، القبيلة.
 * يحافظ على الكتابة الأصلية (بالهمزات) قدر الإمكان.
 */
export function splitFullName(fullName) {
  const original = String(fullName || '').replace(/\s+/g, ' ').trim();
  if (!original) return { first_name: '', father_name: '', grandfather_name: '', tribe: '' };
  const words = original.split(' ').filter((w) => !CONNECTORS.has(normalizeArabic(w)));
  const merged = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const n = normalizeArabic(w);
    const next = words[i + 1];
    if (PREFIX_JOIN.has(n) && next) {
      merged.push(w + ' ' + next);
      i++;
    } else if (n.startsWith('ال') && merged.length === 1 && i < words.length - 1 && words.length > 3) {
      merged[0] = merged[0] + ' ' + w;
    } else {
      merged.push(w);
    }
  }
  let tribe = '';
  if (merged.length >= 3 && normalizeArabic(merged[merged.length - 1]).startsWith('ال')) {
    tribe = merged.pop();
  }
  return {
    first_name: merged[0] || '',
    father_name: merged[1] || '',
    grandfather_name: merged[2] || '',
    tribe,
  };
}

/** بناء الاسم الكامل من أجزائه عند غيابه. */
export function composeFullName(s) {
  const parts = [s.first_name, s.father_name, s.grandfather_name].filter(Boolean);
  let out = parts[0] || '';
  if (parts[1]) out += ' بنت ' + parts[1];
  if (parts[2]) out += ' بن ' + parts[2];
  if (s.tribe) out += ' ' + s.tribe;
  return out.trim();
}
