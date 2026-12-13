import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { api } from '../api.js';
import { hrefFor } from '../router.js';
import { exportLinks, saveBlob } from './excel.js';
import { useToast } from './AdminApp.jsx';

function QR({ text, size = 220 }) {
  const [url, setUrl] = useState('');
  useEffect(() => { QRCode.toDataURL(text, { width: size * 2, margin: 1, color: { dark: '#554663', light: '#FFFFFF' }, errorCorrectionLevel: 'M' }).then(setUrl); }, [text, size]);
  return url ? <img src={url} width={size} height={size} alt={`رمز QR للرابط ${text}`} /> : <div className="spinner dark" />;
}

export default function Links({ settings, onSettings, version }) {
  const origin = (settings.siteUrl || (location.origin + (__DEMO__ ? location.pathname : ''))).replace(/\/$/, '');
  const [siteUrl, setSiteUrl] = useState(settings.siteUrl || '');
  const [students, setStudents] = useState([]);
  const [qrFor, setQrFor] = useState(null);
  const [toast, toastNode] = useToast();
  useEffect(() => { api('admin/students').then((d) => setStudents(d.students)); }, [version]);
  const home = origin + (__DEMO__ ? '' : '/');
  const linkOf = (s) => origin + hrefFor('/s/' + s.link_token);

  async function copy(t) { try { await navigator.clipboard.writeText(t); toast('تم نسخ الرابط ✔'); } catch { prompt('انسخي الرابط:', t); } }
  async function downloadQR(text, name) {
    const url = await QRCode.toDataURL(text, { width: 1024, margin: 2, color: { dark: '#554663', light: '#FFFFFF' } });
    const blob = await (await fetch(url)).blob(); saveBlob(blob, name);
  }
  async function regen(s) {
    if (!confirm('سيتوقف الرابط القديم عن العمل. متابعة؟')) return;
    const d = await api('admin/students/regenerate-link', { method: 'POST', body: { id: s.id } });
    setStudents((l) => l.map((x) => (x.id === s.id ? d.student : x))); toast('تم توليد رابط جديد');
  }
  async function saveUrl() {
    try { const d = await api('admin/settings', { method: 'POST', body: { siteUrl: siteUrl.trim() } }); onSettings(d.settings); toast('تم الحفظ'); } catch (e) { toast(e.message); }
  }

  return (
    <>
      <section className="glass panel">
        <h2>رابط الموقع ورمز QR</h2>
        <div className="grid2" style={{ alignItems: 'center' }}>
          <div>
            <div className="field"><label>رابط الموقع المنشور (اختياري — يُستخدم تلقائيًا رابط الصفحة الحالية)</label>
              <div className="row"><input className="input grow" dir="ltr" placeholder="https://hasad.example.com" value={siteUrl} onChange={(e) => setSiteUrl(e.target.value)} /><button className="btn soft small" onClick={saveUrl}>حفظ</button></div></div>
            <p style={{ direction: 'ltr', textAlign: 'right', wordBreak: 'break-all' }}><b>{home}</b></p>
            <div className="row"><button className="btn small" onClick={() => copy(home)}>نسخ رابط الموقع</button><button className="btn soft small" onClick={() => downloadQR(home, 'hasad-jehdi-qr.png')}>تحميل رمز QR</button></div>
          </div>
          <div style={{ textAlign: 'center' }}><div className="qr-box"><QR text={home} /></div></div>
        </div>
      </section>
      <section className="glass panel">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2>الروابط الشخصية للطالبات</h2>
          <button className="btn soft small" onClick={() => exportLinks(students, origin, hrefFor)}>تصدير كل الروابط إلى Excel</button>
        </div>
        {settings.accessMode === 'name' && <div className="notice gold">الروابط الشخصية معطّلة حاليًا من الإعدادات (طريقة الوصول: البحث بالاسم فقط).</div>}
        <p className="muted">أرسلي لكل طالبة رابطها بشكل فردي؛ الرابط عشوائي ولا يحتاج إلى رمز سري.</p>
        <div className="table-wrap" style={{ maxHeight: '60vh' }}>
          <table className="t"><thead><tr><th>الطالبة</th><th>الشعبة</th><th>الرابط</th><th></th></tr></thead>
            <tbody>{students.map((s) => (
              <tr key={s.id}>
                <td>{s.full_name}</td><td>{s.section}</td>
                <td style={{ direction: 'ltr', fontSize: '.78rem', maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis' }}>{linkOf(s)}</td>
                <td><div className="row" style={{ flexWrap: 'nowrap', gap: 6 }}>
                  <button className="btn soft small" onClick={() => copy(linkOf(s))}>نسخ</button>
                  <button className="btn soft small" onClick={() => setQrFor(s)}>QR</button>
                  <button className="btn soft small" onClick={() => regen(s)}>رابط جديد</button>
                </div></td>
              </tr>))}</tbody></table>
        </div>
      </section>
      {qrFor && (
        <div className="modal-bg" onClick={() => setQrFor(null)}>
          <div className="modal" style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginTop: 0 }}>{qrFor.full_name}</h2>
            <div className="qr-box"><QR text={linkOf(qrFor)} size={240} /></div>
            <div className="actions"><button className="btn" onClick={() => downloadQR(linkOf(qrFor), `hasad-jehdi-qr-${qrFor.id}.png`)}>تحميل</button><button className="btn soft" onClick={() => setQrFor(null)}>إغلاق</button></div>
          </div>
        </div>
      )}
      {toastNode}
    </>
  );
}
