// تنسيق الأرقام بالأرقام العربية (٠١٢٣…)
const nf = new Intl.NumberFormat('ar-u-nu-arab', { maximumFractionDigits: 2 });
export const ar = (n) => (n === null || n === undefined || Number.isNaN(n) ? '—' : nf.format(n));
export const pct = (n) => `${ar(n)}٪`;
export const toLatinDigits = (s) => String(s ?? '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫]/g, '.');
