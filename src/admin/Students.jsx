import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { ar } from '../format.js';
import { navigate } from '../router.js';
import { normalizeArabic, splitFullName } from '../../core/names.js';
import { useToast } from './AdminApp.jsx';

const EMPTY = { isNew: true, id: '', full_name: '', first_name: '', father_name: '', grandfather_name: '', tribe: '', section: '', quiz1: '', quiz2: '', practical: '', oral: '', homework: '', custom_message: '', hidden: false };

export function StudentForm({ initial, settings, onClose, onSaved }) {
  const [s, setS] = useState({ ...EMPTY, ...initial, ...Object.fromEntries(settings.tools.map((t) => [t.key, initial?.[t.key] ?? ''])) });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setS((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  function autoSplit() { setS((x) => ({ ...x, ...splitFullName(x.full_name) })); }
  async function save(e) {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      const body = { ...s };
      for (const t of settings.tools) body[t.key] = s[t.key] === '' ? null : s[t.key];
      const d = await api('admin/students', { method: 'POST', body });
      onSaved(d.student);
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  }
  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={save}>
        <h2 style={{ marginTop: 0 }}>{s.isNew ? 'إضافة طالبة' : 'تعديل بيانات طالبة'}</h2>
        <div className="field"><label>الاسم الكامل</label>
          <div className="row"><input className="input grow" value={s.full_name} onChange={set('full_name')} onBlur={() => !s.first_name && autoSplit()} />
            <button type="button" className="btn soft small" onClick={autoSplit}>تقسيم تلقائي</button></div></div>
        <div className="grid2">
          <div className="field"><label>الاسم الأول *</label><input className="input" value={s.first_name} onChange={set('first_name')} required /></div>
          <div className="field"><label>اسم الأب</label><input className="input" value={s.father_name} onChange={set('father_name')} /></div>
          <div className="field"><label>اسم الجد</label><input className="input" value={s.grandfather_name} onChange={set('grandfather_name')} /></div>
          <div className="field"><label>القبيلة</label><input className="input" value={s.tribe} onChange={set('tribe')} /></div>
          <div className="field"><label>الصف والشعبة</label><input className="input" value={s.section} onChange={set('section')} placeholder="مثال: ١١/١" /></div>
          {s.isNew && <div className="field"><label>المعرّف الداخلي (اختياري)</label><input className="input" value={s.id} onChange={set('id')} dir="ltr" /></div>}
        </div>
        <h3>الدرجات <span className="muted">(اتركي الخانة فارغة إذا لم تُرصد بعد)</span></h3>
        <div className="grid2">
          {settings.tools.map((t) => (
            <div className="field" key={t.key}><label>{t.label} (من {ar(t.max)})</label>
              <input className="input" inputMode="decimal" value={s[t.key] ?? ''} onChange={set(t.key)} /></div>
          ))}
        </div>
        <div className="field"><label>رسالة تعزيز خاصة (اختياري — لها الأولوية على الرسالة التلقائية)</label>
          <textarea className="textarea" value={s.custom_message || ''} onChange={set('custom_message')} placeholder="اكتبي رسالة شخصية… يمكنكِ استخدام {name} للاسم الأول" /></div>
        <label className="switch" style={{ marginTop: 12 }}><input type="checkbox" checked={!!s.hidden} onChange={set('hidden')} /> إخفاء نتيجة هذه الطالبة</label>
        {err && <div className="notice pink">{err}</div>}
        <div className="actions"><button className="btn" disabled={busy}>{busy ? <span className="spinner" /> : 'حفظ'}</button><button type="button" className="btn soft" onClick={onClose}>إلغاء</button></div>
      </form>
    </div>
  );
}

function ScoreCell({ s, tool, onSave }) {
  const [v, setV] = useState(s[tool.key] ?? '');
  useEffect(() => setV(s[tool.key] ?? ''), [s, tool.key]);
  return <input className="cell" inputMode="decimal" aria-label={`${tool.label} — ${s.full_name}`} value={v} onChange={(e) => setV(e.target.value)}
    onBlur={() => { if (String(v) !== String(s[tool.key] ?? '')) onSave(s, tool.key, v); }} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />;
}

export default function Students({ settings, version, refresh }) {
  const [list, setList] = useState(null);
  const [q, setQ] = useState('');
  const [sec, setSec] = useState('');
  const [edit, setEdit] = useState(null);
  const [toast, toastNode] = useToast();
  const load = () => api('admin/students').then((d) => setList(d.students)).catch((e) => toast(e.message));
  useEffect(() => { load(); }, [version]); // eslint-disable-line

  const sections = useMemo(() => [...new Set((list || []).map((s) => s.section).filter(Boolean))].sort(), [list]);
  const shown = useMemo(() => (list || []).filter((s) => (!sec || s.section === sec) && (!q || normalizeArabic(s.full_name).includes(normalizeArabic(q)) || String(s.id).includes(q))), [list, q, sec]);

  async function saveScore(s, key, val) {
    try {
      const d = await api('admin/students', { method: 'POST', body: { id: s.id, [key]: val === '' ? null : val } });
      setList((l) => l.map((x) => (x.id === s.id ? d.student : x))); toast('تم حفظ الدرجة ✔');
    } catch (e) { toast(e.message); load(); }
  }
  async function toggleHidden(s) {
    await api('admin/students/bulk', { method: 'POST', body: { ids: [s.id], hidden: !s.hidden } }); load(); refresh();
  }
  async function remove(s) {
    if (!confirm(`هل أنتِ متأكدة من حذف «${s.full_name}»؟ لا يمكن التراجع عن الحذف.`)) return;
    await api('admin/students/delete', { method: 'POST', body: { id: s.id } }); toast('تم الحذف'); load(); refresh();
  }

  return (
    <section className="glass panel">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h2>إدارة الطالبات <span className="muted">({ar(shown.length)} من {ar(list?.length || 0)})</span></h2>
        <button className="btn small" onClick={() => setEdit({})}>+ إضافة طالبة</button>
      </div>
      <div className="row" style={{ margin: '8px 0 12px' }}>
        <input className="input grow" placeholder="ابحثي بالاسم أو المعرّف…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="select" style={{ width: 170 }} value={sec} onChange={(e) => setSec(e.target.value)}>
          <option value="">كل الشعب</option>{sections.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <p className="muted" style={{ marginTop: 0 }}>يمكنكِ تعديل الدرجات مباشرة في الجدول (تُحفظ عند الخروج من الخانة).</p>
      {!list ? <div className="spinner dark" /> : (
        <div className="table-wrap" style={{ maxHeight: '65vh' }}>
          <table className="t">
            <thead><tr><th>الاسم</th><th>الشعبة</th>{settings.tools.map((t) => <th key={t.key} title={t.label}>{t.label.replace('الاختبار ', '')}<br /><span className="muted">/{ar(t.max)}</span></th>)}<th>المجموع</th><th>الحالة</th><th>إجراءات</th></tr></thead>
            <tbody>
              {shown.map((s) => (
                <tr key={s.id}>
                  <td style={{ whiteSpace: 'normal', minWidth: 200 }}><b>{s.full_name}</b>{s.custom_message ? <span className="tag gold" style={{ marginInlineStart: 6 }}>رسالة خاصة</span> : null}</td>
                  <td>{s.section}</td>
                  {settings.tools.map((t) => <td key={t.key}><ScoreCell s={s} tool={t} onSave={saveScore} /></td>)}
                  <td><b>{s.complete ? ar(s.total) : <span className="tag pink">غير مكتمل</span>}</b></td>
                  <td>{s.hidden ? <span className="tag pink">مخفية</span> : s.visible ? <span className="tag sage">منشورة</span> : <span className="tag">غير منشورة</span>}</td>
                  <td>
                    <div className="row" style={{ flexWrap: 'nowrap', gap: 6 }}>
                      <button className="btn soft small" onClick={() => setEdit(s)}>تعديل</button>
                      <button className="btn soft small" onClick={() => navigate('/admin/preview/' + encodeURIComponent(s.id))}>معاينة</button>
                      <button className="btn soft small" onClick={() => toggleHidden(s)}>{s.hidden ? 'إظهار' : 'إخفاء'}</button>
                      <button className="btn danger small" onClick={() => remove(s)}>حذف</button>
                    </div>
                  </td>
                </tr>
              ))}
              {!shown.length && <tr><td colSpan={10} className="muted">لا توجد طالبات بعد — أضيفي طالبة أو استوردي ملف Excel.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      {edit && <StudentForm initial={edit.id ? { ...edit, isNew: false } : EMPTY} settings={settings} onClose={() => setEdit(null)}
        onSaved={() => { setEdit(null); toast('تم الحفظ ✔'); load(); refresh(); }} />}
      {toastNode}
    </section>
  );
}
