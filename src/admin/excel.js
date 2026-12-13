// أدوات Excel / CSV في لوحة المعلمة (تُحمَّل عند الحاجة فقط)
import { TEMPLATE_HEADERS, rowsToRecords } from '../../core/importer.js';

async function ExcelJS() {
  const m = await import('exceljs');
  return m.default || m;
}

export function saveBlob(blob, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

function styleHeader(ws, color = 'FFE5DDF5') {
  ws.getRow(1).font = { bold: true, name: 'Tajawal', size: 12 };
  ws.getRow(1).alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  ws.getRow(1).height = 34;
  ws.getRow(1).eachCell((c) => { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: color } }; });
  ws.views = [{ rightToLeft: true, state: 'frozen', ySplit: 1 }];
}

/** نموذج Excel فارغ جاهز للتعبئة */
export async function downloadTemplate(tools) {
  const E = await ExcelJS();
  const wb = new E.Workbook();
  wb.creator = 'حصاد جهدي';
  const ws = wb.addWorksheet('الدرجات', { views: [{ rightToLeft: true }] });
  const max = Object.fromEntries(tools.map((t) => [t.key, t.max]));
  ws.columns = TEMPLATE_HEADERS.map(([k, label]) => ({ header: max[k] ? `${label} (${max[k]})` : label, key: k, width: k === 'full_name' ? 42 : k === 'custom_message' ? 50 : 16 }));
  styleHeader(ws);
  ws.addRow({ id: 'مثال-1', full_name: 'اسم تجريبي بنت محمد بن علي القبيلة', first_name: '', father_name: '', grandfather_name: '', tribe: '', section: '١١/١', quiz1: 9.5, quiz2: 10, practical: 8, oral: 5, homework: 4.5, custom_message: '' });
  ws.getRow(2).font = { italic: true, color: { argb: 'FF8E7AA0' } };
  for (let r = 2; r <= 400; r++) {
    for (const t of tools) {
      const col = TEMPLATE_HEADERS.findIndex(([k]) => k === t.key) + 1;
      ws.getCell(r, col).dataValidation = { type: 'decimal', operator: 'between', allowBlank: true, formulae: [0, t.max], showErrorMessage: true, errorTitle: 'درجة غير صالحة', error: `الدرجة يجب أن تكون بين 0 و ${t.max}` };
    }
  }
  const help = wb.addWorksheet('تعليمات', { views: [{ rightToLeft: true }] });
  help.columns = [{ width: 110 }];
  [
    'تعليمات تعبئة النموذج',
    '١) احذفي صف المثال قبل الرفع.',
    '٢) يكفي عمود «الاسم الكامل» وسيُقسَّم تلقائيًا إلى (الأول، الأب، الجد، القبيلة)، ويمكنك مراجعة التقسيم قبل الاعتماد.',
    '٣) للأسماء المركبة (مثل: نور الهدى، عبد الله) يُفضَّل تعبئة أعمدة الأسماء المنفصلة يدويًا.',
    '٤) اتركي خانة الدرجة فارغة إذا لم تُرصد بعد — ستظهر للطالبة «لم تُرصد بعد».',
    '٥) الدرجات العشرية مدعومة (مثل 9.5 أو ٩٫٥).',
    '٦) «المعرّف الداخلي» اختياري، لكنه يضمن تحديث السجل نفسه عند رفع ملف جديد. إن تُرك فارغًا تتم المطابقة بالاسم الكامل والشعبة.',
    '٧) «رسالة تعزيز خاصة» اختيارية، ولها الأولوية على الرسالة التلقائية. يمكن استخدام {name} لإدراج الاسم الأول.',
  ].forEach((t, i) => { const r = help.addRow([t]); r.font = { name: 'Tajawal', size: i ? 12 : 15, bold: !i }; r.alignment = { wrapText: true }; });
  const buf = await wb.xlsx.writeBuffer();
  saveBlob(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'hasad-jehdi-template.xlsx');
}

function cellValue(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'object') {
    if (v.richText) return v.richText.map((x) => x.text).join('');
    if ('result' in v) return v.result ?? '';
    if (v.text) return v.text;
    if (v instanceof Date) return v.toISOString().slice(0, 10);
  }
  return v;
}

function parseCSV(text) {
  const rows = []; let row = []; let cur = ''; let q = false;
  const delim = (text.split('\n')[0].match(/;/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c;
    } else if (c === '"') q = true;
    else if (c === delim) { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (c !== '\r') cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
}

function decodeText(buf) {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(buf).replace(/^﻿/, ''); }
  catch { return new TextDecoder('windows-1256').decode(buf); } // ملفات CSV العربية القديمة من Excel
}

/** قراءة ملف XLSX أو CSV وإرجاع السجلات */
export async function readSheetFile(file) {
  const buf = await file.arrayBuffer();
  let grid;
  if (/\.csv$/i.test(file.name) || file.type === 'text/csv') {
    grid = parseCSV(decodeText(buf));
  } else {
    const E = await ExcelJS();
    const wb = new E.Workbook();
    await wb.xlsx.load(buf);
    const ws = wb.worksheets.find((w) => w.rowCount > 0) || wb.worksheets[0];
    grid = [];
    ws.eachRow({ includeEmpty: false }, (r) => {
      const vals = [];
      for (let c = 1; c <= ws.columnCount; c++) vals.push(cellValue(r.getCell(c).value));
      grid.push(vals);
    });
  }
  // البحث عن صف العناوين ضمن أول ١٠ صفوف
  const { mapHeaders } = await import('../../core/importer.js');
  let hIdx = 0, best = 0;
  grid.slice(0, 10).forEach((r, i) => { const n = Object.keys(mapHeaders(r)).length; if (n > best) { best = n; hIdx = i; } });
  if (best < 2) throw new Error('لم نتعرف على أعمدة الملف. استخدمي النموذج الجاهز.');
  const records = rowsToRecords(grid[hIdx], grid.slice(hIdx + 1));
  return { records, columns: Object.keys(mapHeaders(grid[hIdx])) };
}

/** تصدير الطالبات والإحصائيات إلى Excel */
export async function exportExcel(students, stats, settings) {
  const E = await ExcelJS();
  const wb = new E.Workbook();
  const ws = wb.addWorksheet('الطالبات', { views: [{ rightToLeft: true }] });
  ws.columns = [
    ...TEMPLATE_HEADERS.slice(0, 7).map(([k, l]) => ({ header: l, key: k, width: k === 'full_name' ? 40 : 14 })),
    ...settings.tools.map((t) => ({ header: `${t.label} (${t.max})`, key: t.key, width: 14 })),
    { header: 'مجموع أعمال الفصل (40)', key: 'total', width: 16 },
    { header: 'النسبة ٪', key: 'percent', width: 10 },
    { header: 'أعلى مجموع ممكن (100)', key: 'maxPossible', width: 16 },
    { header: 'الحالة', key: 'status', width: 16 },
    { header: 'رسالة تعزيز خاصة', key: 'custom_message', width: 40 },
  ];
  styleHeader(ws);
  for (const s of students) ws.addRow({ ...s, total: s.complete ? s.total : 'لم يكتمل الرصد', status: s.hidden ? 'مخفية' : s.visible ? 'منشورة' : 'غير منشورة' });
  const st = wb.addWorksheet('الإحصائيات', { views: [{ rightToLeft: true }] });
  st.columns = [{ header: 'المؤشر', key: 'k', width: 36 }, { header: 'القيمة', key: 'v', width: 18 }];
  styleHeader(st, 'FFDCEBDD');
  [['عدد الطالبات', stats.count], ['مكتملات الرصد', stats.completeCount], ['متوسط أعمال الفصل', stats.average], ['أعلى درجة', stats.highest], ['أقل درجة', stats.lowest], ['الحاصلات على الدرجة الكاملة', stats.fullMarks]].forEach(([k, v]) => st.addRow({ k, v }));
  st.addRow({});
  st.addRow({ k: 'متوسط أدوات التقويم', v: '' }).font = { bold: true };
  stats.tools.forEach((t) => st.addRow({ k: `${t.label} (من ${t.max})`, v: t.average }));
  st.addRow({});
  st.addRow({ k: 'الشعب', v: 'العدد / المتوسط / الأعلى / الأقل' }).font = { bold: true };
  stats.bySection.forEach((b) => st.addRow({ k: b.section, v: `${b.count} / ${b.average ?? '—'} / ${b.highest ?? '—'} / ${b.lowest ?? '—'}` }));
  st.addRow({});
  st.addRow({ k: 'توزيع الدرجات', v: '' }).font = { bold: true };
  stats.distribution.forEach((d) => st.addRow({ k: d.label, v: d.count }));
  const buf = await wb.xlsx.writeBuffer();
  saveBlob(new Blob([buf]), `hasad-jehdi-report-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export async function exportLinks(students, origin, hrefFor) {
  const E = await ExcelJS();
  const wb = new E.Workbook();
  const ws = wb.addWorksheet('الروابط', { views: [{ rightToLeft: true }] });
  ws.columns = [{ header: 'الاسم الكامل', key: 'n', width: 42 }, { header: 'الشعبة', key: 's', width: 12 }, { header: 'الرابط الشخصي', key: 'l', width: 70 }];
  styleHeader(ws);
  students.forEach((s) => ws.addRow({ n: s.full_name, s: s.section, l: origin + hrefFor('/s/' + s.link_token) }));
  const buf = await wb.xlsx.writeBuffer();
  saveBlob(new Blob([buf]), 'hasad-jehdi-student-links.xlsx');
}
