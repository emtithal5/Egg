import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { ar } from '../format.js';
import { navigate } from '../router.js';
import { useToast } from './AdminApp.jsx';

export default function Publish({ settings, onSettings, version, refresh }) {
  const [students, setStudents] = useState([]);
  const [closed, setClosed] = useState(settings.closedMessage);
  const [toast, toastNode] = useToast();
  useEffect(() => { api('admin/students').then((d) => setStudents(d.students)); }, [version]);
  const sections = useMemo(() => [...new Set(students.map((s) => s.section).filter(Boolean))].sort(), [students]);

  async function save(patch, msg) {
    try { const d = await api('admin/settings', { method: 'POST', body: patch }); onSettings(d.settings); toast(msg || 'تم الحفظ ✔'); }
    catch (e) { toast(e.message); }
  }
  const toggleSection = (s) => {
    const set = new Set(settings.publishedSections);
    set.has(s) ? set.delete(s) : set.add(s);
    save({ publishedSections: [...set] }, `تم تحديث نشر الشعبة ${s}`);
  };
  async function toggleHidden(s) { await api('admin/students/bulk', { method: 'POST', body: { ids: [s.id], hidden: !s.hidden } }); refresh(); }

  return (
    <>
      <section className="glass panel">
        <h2>نشر النتائج</h2>
        <div className="notice" style={{ textAlign: 'right', background: settings.published ? 'var(--sage)' : 'var(--pink)' }}>
          الحالة الآن: <b>{settings.published ? 'النتائج منشورة لجميع الشعب' : settings.publishedSections.length ? `منشورة للشعب: ${settings.publishedSections.join('، ')}` : 'النتائج مخفية عن جميع الطالبات'}</b>
        </div>
        <div className="actions" style={{ justifyContent: 'flex-start' }}>
          <button className="btn" onClick={() => confirm('نشر النتائج لجميع الطالبات؟') && save({ published: true }, 'تم نشر النتائج 🎉')} disabled={settings.published}>نشر النتائج للجميع</button>
          <button className="btn soft" onClick={() => save({ published: false, publishedSections: [] }, 'تم إخفاء النتائج')}>إخفاء جميع النتائج</button>
        </div>
        <h3>نشر شعبة محددة</h3>
        <p className="muted">عند إخفاء النتائج للجميع، يمكنكِ نشر شعب بعينها فقط.</p>
        <div className="row">
          {sections.map((s) => (
            <label key={s} className="switch glass" style={{ padding: '8px 14px', borderRadius: 16 }}>
              <input type="checkbox" checked={settings.published || settings.publishedSections.includes(s)} disabled={settings.published} onChange={() => toggleSection(s)} /> الشعبة {s}
              <span className="muted">({ar(students.filter((x) => x.section === s).length)})</span>
            </label>
          ))}
          {!sections.length && <span className="muted">لا توجد شعب بعد.</span>}
        </div>
        <h3>رسالة إغلاق النتائج</h3>
        <div className="row"><input className="input grow" value={closed} onChange={(e) => setClosed(e.target.value)} /><button className="btn soft small" onClick={() => save({ closedMessage: closed })}>حفظ</button></div>
      </section>
      <section className="glass panel">
        <h2>إخفاء نتيجة طالبة محددة ومعاينتها</h2>
        <div className="table-wrap" style={{ maxHeight: '55vh' }}>
          <table className="t"><thead><tr><th>الطالبة</th><th>الشعبة</th><th>الحالة</th><th>إخفاء</th><th>معاينة</th></tr></thead>
            <tbody>{students.map((s) => (
              <tr key={s.id}>
                <td>{s.full_name}</td><td>{s.section}</td>
                <td>{s.hidden ? <span className="tag pink">مخفية</span> : s.visible ? <span className="tag sage">منشورة</span> : <span className="tag">بانتظار النشر</span>}</td>
                <td><label className="switch"><input type="checkbox" checked={s.hidden} onChange={() => toggleHidden(s)} /></label></td>
                <td><button className="btn soft small" onClick={() => navigate('/admin/preview/' + encodeURIComponent(s.id))}>معاينة التجربة</button></td>
              </tr>))}</tbody></table>
        </div>
      </section>
      {toastNode}
    </>
  );
}
