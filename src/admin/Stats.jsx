import React, { useEffect, useState } from 'react';
import { api } from '../api.js';
import { ar, pct } from '../format.js';
import { exportExcel } from './excel.js';
import { useToast } from './AdminApp.jsx';

function Bars({ rows, max, fmt = ar, color }) {
  return (
    <div className="bars">
      {rows.map((r) => (
        <div className="barline" key={r.label}>
          <span>{r.label}</span>
          <div className="track"><div className="fill" style={{ width: `${max ? (Math.max(0, r.value || 0) / max) * 100 : 0}%`, background: color }} /></div>
          <span className="val">{r.value == null ? '—' : fmt(r.value)}</span>
        </div>
      ))}
    </div>
  );
}

export default function Stats({ settings, version }) {
  const [stats, setStats] = useState(null);
  const [err, setErr] = useState('');
  const [toast, toastNode] = useToast();
  useEffect(() => { api('admin/stats').then((d) => setStats(d.stats)).catch((e) => setErr(e.message)); }, [version]);
  if (err) return <div className="notice pink">{err}</div>;
  if (!stats) return <div className="glass panel"><div className="spinner dark" /></div>;
  const maxDist = Math.max(1, ...stats.distribution.map((d) => d.count));
  async function doExport() {
    const { students } = await api('admin/students');
    await exportExcel(students, stats, settings); toast('تم تصدير التقرير ✔');
  }
  return (
    <>
      <section className="glass panel">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2>نظرة عامة <span className="muted">(خاصة بالمعلمة فقط)</span></h2>
          <button className="btn soft small" onClick={doExport}>تصدير البيانات والإحصائيات إلى Excel</button>
        </div>
        <div className="kpis">
          <div className="kpi"><b>{ar(stats.count)}</b><span>عدد الطالبات</span></div>
          <div className="kpi"><b>{ar(stats.average)}</b><span>متوسط أعمال الفصل (من ٤٠)</span></div>
          <div className="kpi"><b>{ar(stats.highest)}</b><span>أعلى درجة</span></div>
          <div className="kpi"><b>{ar(stats.lowest)}</b><span>أقل درجة</span></div>
          <div className="kpi"><b>{ar(stats.fullMarks)}</b><span>الحاصلات على ٤٠ / ٤٠</span></div>
          <div className="kpi"><b>{ar(stats.incompleteCount)}</b><span>لم يكتمل رصدهن</span></div>
        </div>
      </section>
      <div className="grid2">
        <section className="glass panel">
          <h2>توزيع درجات أعمال الفصل</h2>
          <Bars rows={stats.distribution.map((d) => ({ label: d.label, value: d.count }))} max={maxDist} color="linear-gradient(90deg, #e7a9bd, #9c86cf)" />
          <p className="muted">يُحتسب للطالبات مكتملات الرصد فقط.</p>
        </section>
        <section className="glass panel">
          <h2>متوسط كل أداة تقويم</h2>
          <Bars rows={stats.tools.map((t) => ({ label: `${t.label} (من ${ar(t.max)})`, value: t.percent }))} max={100} fmt={pct} color="linear-gradient(90deg, #bfdcc3, #7fb588)" />
          <table className="t" style={{ marginTop: 10 }}><thead><tr><th>الأداة</th><th>المتوسط</th><th>درجات كاملة</th><th>مرصودة</th></tr></thead>
            <tbody>{stats.tools.map((t) => <tr key={t.key}><td>{t.label}</td><td>{ar(t.average)} / {ar(t.max)}</td><td>{ar(t.fullCount)}</td><td>{ar(t.recorded)}</td></tr>)}</tbody></table>
        </section>
      </div>
      <section className="glass panel">
        <h2>مقارنة أداء الشعب</h2>
        <Bars rows={stats.bySection.map((b) => ({ label: `${b.section} (${ar(b.count)} طالبة)`, value: b.average }))} max={40} color="linear-gradient(90deg, #ecd8a6, #c9a253)" />
        <div className="table-wrap" style={{ marginTop: 12 }}>
          <table className="t"><thead><tr><th>الشعبة</th><th>العدد</th><th>المتوسط</th><th>الأعلى</th><th>الأقل</th><th>درجات كاملة</th></tr></thead>
            <tbody>{stats.bySection.map((b) => <tr key={b.section}><td>{b.section}</td><td>{ar(b.count)}</td><td>{ar(b.average)}</td><td>{ar(b.highest)}</td><td>{ar(b.lowest)}</td><td>{ar(b.fullMarks)}</td></tr>)}</tbody></table>
        </div>
      </section>
      <section className="glass panel">
        <h2>أدوات تقويم تحتاج إلى تعزيز</h2>
        {stats.needsSupport.length ? (
          <ul style={{ margin: 0, paddingInlineStart: 20, lineHeight: 2 }}>
            {stats.needsSupport.map((t) => <li key={t.key}><b>{t.label}</b>: متوسط الإنجاز {pct(t.percent)} — يُقترح تخصيص مراجعة أو نشاط داعم.</li>)}
          </ul>
        ) : <p className="muted">جميع أدوات التقويم متوسط إنجازها ٨٥٪ فأكثر 🌟</p>}
      </section>
      {toastNode}
    </>
  );
}
