import React, { useState } from 'react';
import { api } from '../api.js';
import { ar } from '../format.js';
import { DEFAULT_SETTINGS } from '../../core/defaults.js';
import { applyTheme } from '../useSettings.js';
import { useToast } from './AdminApp.jsx';

const TEXT_FIELDS = [
  ['siteTitle', 'عنوان الموقع'], ['siteSubtitle', 'العنوان الفرعي'], ['tagline', 'العبارة الترحيبية'],
  ['schoolName', 'اسم المدرسة'], ['teacherName', 'اسم المعلمة'], ['subject', 'المادة'], ['grade', 'الصف'], ['term', 'الفصل الدراسي'],
];
const COLORS = [['cream', 'الأبيض السكري'], ['pink', 'الوردي البودري'], ['mauve', 'الموف الفاتح'], ['sage', 'الأخضر المريمي'], ['plum', 'البنفسجي الداكن'], ['gold', 'الذهبي الهادئ']];

export default function SettingsTab({ settings, onSettings }) {
  const [s, setS] = useState(JSON.parse(JSON.stringify(settings)));
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [toast, toastNode] = useToast();
  const sum = Math.round(s.tools.reduce((a, t) => a + Number(t.max || 0), 0) * 100) / 100;
  const set = (k, v) => setS((x) => ({ ...x, [k]: v }));

  async function save() {
    setBusy(true);
    try { const d = await api('admin/settings', { method: 'POST', body: s }); onSettings(d.settings); setS(JSON.parse(JSON.stringify(d.settings))); toast('تم حفظ الإعدادات ✔'); }
    catch (e) { toast(e.message); } finally { setBusy(false); }
  }
  async function changePw(e) {
    e.preventDefault();
    if (pw.next !== pw.confirm) return toast('كلمتا المرور غير متطابقتين');
    try { await api('admin/password', { method: 'POST', body: { current: pw.current, next: pw.next } }); toast('تم تغيير كلمة المرور ✔'); setPw({ current: '', next: '', confirm: '' }); }
    catch (x) { toast(x.message); }
  }

  return (
    <>
      <section className="glass panel">
        <h2>معلومات الموقع</h2>
        <div className="grid2">
          {TEXT_FIELDS.map(([k, l]) => <div className="field" key={k}><label>{l}</label><input className="input" value={s[k]} onChange={(e) => set(k, e.target.value)} /></div>)}
        </div>
      </section>

      <section className="glass panel">
        <h2>توزيع درجات أعمال الفصل</h2>
        <p className="muted">حدّدي الدرجة النهائية لكل أداة تقويم؛ يجب أن يكون المجموع {ar(40)} درجة. الاختبار النهائي ثابت: {ar(60)} درجة، والمجموع الكلي {ar(100)}.</p>
        <div className="table-wrap">
          <table className="t"><thead><tr><th>أداة التقويم</th><th>الاسم الظاهر للطالبة</th><th>الدرجة النهائية</th></tr></thead>
            <tbody>{s.tools.map((t, i) => (
              <tr key={t.key}><td>{DEFAULT_SETTINGS.tools[i].label}</td>
                <td><input className="cell wide" style={{ width: 220 }} value={t.label} onChange={(e) => set('tools', s.tools.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} /></td>
                <td><input className="cell" inputMode="decimal" value={t.max} onChange={(e) => set('tools', s.tools.map((x, j) => (j === i ? { ...x, max: e.target.value } : x)))} /></td></tr>
            ))}</tbody>
            <tfoot><tr><td colSpan={2}><b>المجموع</b></td><td><span className={`tag ${sum === 40 ? 'sage' : 'pink'}`}>{ar(sum)} / {ar(40)}</span></td></tr></tfoot>
          </table>
        </div>
        {sum !== 40 && <div className="notice pink">المجموع الحالي {ar(sum)} — يجب أن يساوي ٤٠ قبل الحفظ.</div>}
      </section>

      <section className="glass panel">
        <h2>رسائل التعزيز التلقائية</h2>
        <p className="muted">تُختار الرسالة حسب مجموع أعمال الفصل (من الحد الأدنى فأعلى). استخدمي <code>{'{name}'}</code> لإدراج الاسم الأول. الرسالة الفردية للطالبة لها الأولوية.</p>
        {s.messageTiers.map((t, i) => (
          <div key={i} className="glass" style={{ padding: 12, borderRadius: 18, marginTop: 10 }}>
            <div className="row"><label className="muted">من درجة</label>
              <input className="cell" inputMode="decimal" value={t.min} onChange={(e) => set('messageTiers', s.messageTiers.map((x, j) => (j === i ? { ...x, min: e.target.value } : x)))} />
              <span className="muted">فأعلى</span>
              <button className="btn soft small" style={{ marginInlineStart: 'auto' }} onClick={() => set('messageTiers', s.messageTiers.filter((_, j) => j !== i))}>حذف الشريحة</button>
            </div>
            <textarea className="textarea" style={{ marginTop: 8 }} value={t.text} onChange={(e) => set('messageTiers', s.messageTiers.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
          </div>
        ))}
        <div className="actions" style={{ justifyContent: 'flex-start' }}>
          <button className="btn soft small" onClick={() => set('messageTiers', [...s.messageTiers, { min: 0, text: '' }])}>+ إضافة شريحة</button>
          <button className="btn soft small" onClick={() => set('messageTiers', DEFAULT_SETTINGS.messageTiers)}>استعادة الرسائل الافتراضية</button>
        </div>
        <div className="field"><label>رسالة الطالبات غير مكتملات الرصد</label><textarea className="textarea" value={s.incompleteMessage} onChange={(e) => set('incompleteMessage', e.target.value)} /></div>
        <div className="grid2">
          <div className="field"><label>الخاتمة</label><textarea className="textarea" value={s.closingLine} onChange={(e) => set('closingLine', e.target.value)} /></div>
          <div className="field"><label>عبارة التوقيع</label><input className="input" value={s.signatureLine} onChange={(e) => set('signatureLine', e.target.value)} />
            <label style={{ marginTop: 10 }}>الآية</label><input className="input" value={s.verse} onChange={(e) => set('verse', e.target.value)} />
            <label style={{ marginTop: 10 }}>مرجع الآية</label><input className="input" value={s.verseRef} onChange={(e) => set('verseRef', e.target.value)} /></div>
        </div>
      </section>

      <section className="glass panel">
        <h2>طريقة وصول الطالبات</h2>
        {[['both', 'البحث بالاسم + الرابط الشخصي (افتراضي)'], ['name', 'البحث بالاسم فقط'], ['link', 'الرابط الشخصي فقط (خصوصية أعلى)']].map(([v, l]) => (
          <label key={v} className="switch" style={{ display: 'flex', marginTop: 8 }}><input type="radio" name="access" checked={s.accessMode === v} onChange={() => set('accessMode', v)} style={{ width: 22, height: 22, borderRadius: '50%' }} /> {l}</label>
        ))}
        <div className="notice gold" style={{ textAlign: 'right' }}>
          <b>تنبيه مهم:</b> البحث بالاسم وحده لا يضمن التحقق من هوية الطالبة؛ فأي شخص يعرف اسم طالبة وقبيلتها يمكنه رؤية نتيجتها.
          أما <b>الرابط الشخصي</b> فهو رمز عشوائي آمن لا يمكن تخمينه، ويوفر خصوصية أفضل عند إرساله لكل طالبة بشكل فردي.
        </div>
        <div className="field" style={{ maxWidth: 320 }}><label>مسح النتيجة بعد عدم النشاط (بالثواني)</label><input className="input" inputMode="numeric" value={s.inactivitySeconds} onChange={(e) => set('inactivitySeconds', e.target.value)} /></div>
      </section>

      <section className="glass panel">
        <h2>الألوان والعناصر البصرية</h2>
        <div className="row">
          {COLORS.map(([k, l]) => (
            <label key={k} className="glass" style={{ padding: 10, borderRadius: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type="color" value={s.theme[k]} onChange={(e) => { const theme = { ...s.theme, [k]: e.target.value }; set('theme', theme); applyTheme(theme); }} style={{ width: 40, height: 32, border: 0, background: 'none' }} />{l}
            </label>
          ))}
        </div>
        <div className="row" style={{ marginTop: 12 }}>
          <label className="switch"><input type="checkbox" checked={s.showDecorations !== false} onChange={(e) => set('showDecorations', e.target.checked)} /> إظهار الزخارف العلمية العائمة في الخلفية</label>
          <button className="btn soft small" onClick={() => { set('theme', DEFAULT_SETTINGS.theme); applyTheme(DEFAULT_SETTINGS.theme); }}>استعادة الألوان الأصلية</button>
        </div>
      </section>

      <div className="glass panel" style={{ position: 'sticky', bottom: 10, zIndex: 5, display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
        <span className="muted">لا تُطبَّق التغييرات على الطالبات إلا بعد الحفظ.</span>
        <button className="btn" onClick={save} disabled={busy || sum !== 40}>{busy ? <span className="spinner" /> : 'حفظ الإعدادات'}</button>
      </div>

      <section className="glass panel">
        <h2>تغيير كلمة مرور المعلمة</h2>
        <form onSubmit={changePw} className="grid2">
          <div className="field"><label>كلمة المرور الحالية</label><input type="password" className="input" dir="ltr" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} autoComplete="current-password" /></div>
          <div />
          <div className="field"><label>كلمة المرور الجديدة (٨ أحرف على الأقل)</label><input type="password" className="input" dir="ltr" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" /></div>
          <div className="field"><label>تأكيد كلمة المرور</label><input type="password" className="input" dir="ltr" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" /></div>
          <div><button className="btn soft">تغيير كلمة المرور</button></div>
        </form>
      </section>
      {toastNode}
    </>
  );
}
