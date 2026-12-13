// توليد نموذج Excel فارغ: npm run template  →  docs/hasad-jehdi-template.xlsx
import ExcelJS from 'exceljs';
import { TEMPLATE_HEADERS } from '../core/importer.js';
import { DEFAULT_SETTINGS } from '../core/defaults.js';
const max = Object.fromEntries(DEFAULT_SETTINGS.tools.map((t) => [t.key, t.max]));
const wb = new ExcelJS.Workbook();
const ws = wb.addWorksheet('الدرجات', { views: [{ rightToLeft: true, state: 'frozen', ySplit: 1 }] });
ws.columns = TEMPLATE_HEADERS.map(([k, l]) => ({ header: max[k] ? `${l} (${max[k]})` : l, key: k, width: k === 'full_name' ? 42 : k === 'custom_message' ? 50 : 16 }));
ws.getRow(1).font = { bold: true, size: 12 }; ws.getRow(1).height = 34;
ws.getRow(1).alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
ws.getRow(1).eachCell((c) => { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE5DDF5' } }; });
for (let r = 2; r <= 400; r++) for (const [k, m] of Object.entries(max)) {
  ws.getCell(r, TEMPLATE_HEADERS.findIndex(([x]) => x === k) + 1).dataValidation = { type: 'decimal', operator: 'between', allowBlank: true, formulae: [0, m], showErrorMessage: true, error: `الدرجة بين 0 و ${m}` };
}
const help = wb.addWorksheet('تعليمات', { views: [{ rightToLeft: true }] });
help.columns = [{ width: 110 }];
['تعليمات التعبئة', '• يكفي عمود «الاسم الكامل» وسيُقسَّم تلقائيًا، ويمكن مراجعة التقسيم في لوحة التحكم قبل الاعتماد.', '• اتركي خانة الدرجة فارغة إذا لم تُرصد بعد.', '• الدرجات العشرية مدعومة (9.5).', '• المعرّف الداخلي اختياري ويضمن تحديث السجل نفسه عند رفع ملف جديد.', '• رسالة التعزيز الخاصة اختيارية ولها الأولوية على الرسالة التلقائية.']
  .forEach((t, i) => { const r = help.addRow([t]); r.font = { size: i ? 12 : 15, bold: !i }; });
await wb.xlsx.writeFile('docs/hasad-jehdi-template.xlsx');
console.log('docs/hasad-jehdi-template.xlsx');
