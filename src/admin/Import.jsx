import React, { useState } from 'react';
import { api } from '../api.js';
import { ar } from '../format.js';
import { downloadTemplate, readSheetFile } from './excel.js';
import { useToast } from './AdminApp.jsx';

const NAME_FIELDS = [['first_name', 'الأول'], ['father_name', 'الأب'], ['grandfather_name', 'الجد'], ['tribe', 'القبيلة'], ['section', 'الشعبة']];

export default function Import({ settings, refresh }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [replaceAll, setReplaceAll] = useState(false);
  const [onlyIssues, setOnlyIssues] = useState(false);
  const [toast, toastNode] = useToast();

  async function validate(records) {
    const d = await api('admin/import/preview', { method: 'POST', body: { records } });
    setPreview(d);
  }

  async function onFile(e) {
    const f = e.target.files?.[0]; if (!f) return;
    setFile(f); setErr(''); setPreview(null); setBusy('read');
    try {
      const { records } = await readSheetFile(f);
      if (!records.length) throw new Error('الملف لا يحتوي على بيانات.');
      await validate(records);
    } catch (x) { setErr(x.message || 'تعذّرت قراءة الملف.'); } finally { setBusy(''); e.target.value = ''; }
  }

  function edit(i, k, v) {
    setPreview((p) => ({ ...p, rows: p.rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)), dirty: true }));
  }

  async function revalidate() {
    setBusy('check');
    try { await validate(preview.rows.map(({ errors, warnings, action, _row, ...r }) => ({ ...r, id: action === 'update' ? r.id : r.id }))); }
    catch (x) { setErr(x.message); } finally { setBusy(''); }
  }

  async function commit() {
    const s = preview.summary;
    const msg = replaceAll
      ? `⚠️ سيتم حذف جميع بيانات الطالبات الحالية واستبدالها بـ ${s.total} سجلًا من الملف. هل أنتِ متأكدة؟`
      : `سيتم إضافة ${s.new} طالبة جديدة وتحديث ${s.update} سجلًا موجودًا. هل تؤكدين اعتماد البيانات؟`;
    if (!confirm(msg)) return;
    if (replaceAll && !confirm('تأكيد أخير: استبدال جميع البيانات؟ (يُنصح بتنزيل نسخة احتياطية أولًا)')) return;
    setBusy('commit'); setErr('');
    try {
      const d = await api('admin/import/commit', { method: 'POST', body: { rows: preview.rows, replaceAll } });
      toast(`تم اعتماد ${d.saved} سجلًا بنجاح ✔`); setPreview(null); setFile(null); refresh();
    } catch (x) { setErr(x.message); if (x.body?.rows) setPreview((p) => ({ ...p, rows: x.body.rows })); } finally { setBusy(''); }
  }

  const rows = preview ? preview.rows.map((r, i) => ({ r, i })).filter(({ r }) => !onlyIssues || r.errors.length || r.warnings.length) : [];

  return (
    <>
      <section className="glass panel">
        <h2>استيراد الدرجات من Excel أو CSV</h2>
        <ol style={{ margin: '0 0 12px', paddingInlineStart: 20, lineHeight: 2 }}>
          <li>نزّلي النموذج الجاهز وعبّئيه (أو استخدمي ملفكِ إذا كانت عناوين الأعمدة مطابقة).</li>
          <li>ارفعي الملف وراجعي المعاينة: الأخطاء باللون الوردي، والتنبيهات باللون الذهبي.</li>
          <li>صحّحي تقسيم الأسماء عند الحاجة ثم اضغطي «اعتماد البيانات».</li>
        </ol>
        <div className="row">
          <button className="btn soft" onClick={() => downloadTemplate(settings.tools)}>⬇ تحميل نموذج Excel فارغ</button>
          <label className="btn">
            {busy === 'read' ? <span className="spinner" /> : '⬆'} رفع ملف XLSX / CSV
            <input type="file" accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" onChange={onFile} hidden />
          </label>
          {file && <span className="muted">{file.name}</span>}
        </div>
        {err && <div className="notice pink" style={{ textAlign: 'right' }}>{err}</div>}
      </section>

      {preview && (
        <section className="glass panel">
          <h2>معاينة البيانات قبل الاعتماد</h2>
          <div className="kpis" style={{ marginBottom: 12 }}>
            <div className="kpi"><b>{ar(preview.summary.total)}</b><span>إجمالي السجلات</span></div>
            <div className="kpi"><b>{ar(preview.summary.new)}</b><span>طالبات جديدات</span></div>
            <div className="kpi"><b>{ar(preview.summary.update)}</b><span>سجلات ستُحدَّث (دون تكرار)</span></div>
            <div className="kpi"><b>{ar(preview.summary.errors)}</b><span>صفوف بها أخطاء</span></div>
            <div className="kpi"><b>{ar(preview.summary.warnings)}</b><span>صفوف بها تنبيهات</span></div>
          </div>
          <div className="row" style={{ marginBottom: 10 }}>
            <label className="switch"><input type="checkbox" checked={onlyIssues} onChange={(e) => setOnlyIssues(e.target.checked)} /> عرض الصفوف التي تحتاج مراجعة فقط</label>
          </div>
          <div className="table-wrap" style={{ maxHeight: '60vh' }}>
            <table className="t">
              <thead><tr><th>#</th><th>الإجراء</th><th>الاسم الكامل</th>{NAME_FIELDS.map(([, l]) => <th key={l}>{l}</th>)}{settings.tools.map((t) => <th key={t.key}>{t.label.replace('الاختبار ', '')} /{ar(t.max)}</th>)}<th>ملاحظات</th></tr></thead>
              <tbody>
                {rows.map(({ r, i }) => (
                  <tr key={i} className={r.errors.length ? 'err' : r.warnings.length ? 'warn' : ''}>
                    <td>{ar(r._row)}</td>
                    <td>{r.action === 'new' ? <span className="tag sage">جديدة</span> : <span className="tag">تحديث</span>}</td>
                    <td style={{ whiteSpace: 'normal', minWidth: 180 }}>{r.full_name}{r.autoSplit && <div className="muted" style={{ fontSize: '.78rem' }}>قُسّم تلقائيًا — راجعيه</div>}</td>
                    {NAME_FIELDS.map(([k]) => <td key={k}><input className="cell wide" value={r[k] ?? ''} onChange={(e) => edit(i, k, e.target.value)} /></td>)}
                    {settings.tools.map((t) => <td key={t.key}><input className="cell" inputMode="decimal" value={r[t.key] ?? ''} onChange={(e) => edit(i, t.key, e.target.value)} /></td>)}
                    <td style={{ whiteSpace: 'normal', minWidth: 220, fontSize: '.82rem' }}>
                      {r.errors.map((x) => <div key={x}>⛔ {x}</div>)}
                      {r.warnings.map((x) => <div key={x}>💡 {x}</div>)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <label className="switch" style={{ marginTop: 14 }}><input type="checkbox" checked={replaceAll} onChange={(e) => setReplaceAll(e.target.checked)} /> استبدال جميع البيانات الحالية بهذا الملف (بدلًا من الإضافة والتحديث)</label>
          <div className="actions" style={{ justifyContent: 'flex-start' }}>
            <button className="btn soft" onClick={revalidate} disabled={!!busy}>{busy === 'check' ? <span className="spinner dark" /> : '↻'} إعادة التحقق بعد التعديل</button>
            <button className="btn" onClick={commit} disabled={!!busy || preview.summary.errors > 0 || preview.dirty}>{busy === 'commit' ? <span className="spinner" /> : '✔'} اعتماد البيانات</button>
            <button className="btn soft" onClick={() => setPreview(null)}>إلغاء</button>
          </div>
          {preview.dirty && <p className="muted">عدّلتِ بعض الخانات — اضغطي «إعادة التحقق» قبل الاعتماد.</p>}
          {preview.summary.errors > 0 && !preview.dirty && <p className="muted">صحّحي الأخطاء أولًا ثم أعيدي التحقق.</p>}
        </section>
      )}
      {toastNode}
    </>
  );
}
