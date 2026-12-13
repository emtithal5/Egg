import React, { useState } from 'react';
import { api } from '../api.js';
import { saveBlob } from './excel.js';
import { useToast } from './AdminApp.jsx';

export default function Backup({ refresh, onSettings }) {
  const [busy, setBusy] = useState(false);
  const [toast, toastNode] = useToast();
  async function download() {
    const d = await api('admin/backup');
    saveBlob(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' }), `hasad-jehdi-backup-${new Date().toISOString().slice(0, 10)}.json`);
    toast('تم تنزيل النسخة الاحتياطية ✔');
  }
  async function restore(e) {
    const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!confirm(`استعادة ${data.students?.length ?? 0} سجلًا؟ سيتم استبدال جميع البيانات والإعدادات الحالية.`)) return;
      setBusy(true);
      await api('admin/restore', { method: 'POST', body: data });
      const s = await api('admin/settings'); onSettings(s.settings); refresh(); toast('تمت الاستعادة بنجاح ✔');
    } catch (x) { toast(x.message || 'ملف غير صالح'); } finally { setBusy(false); }
  }
  return (
    <section className="glass panel">
      <h2>النسخ الاحتياطي والاستعادة</h2>
      <p>تتضمن النسخة الاحتياطية جميع بيانات الطالبات والدرجات والروابط الشخصية والإعدادات. احفظيها في مكان آمن لأنها تحتوي على بيانات شخصية.</p>
      <div className="row">
        <button className="btn" onClick={download}>⬇ تنزيل نسخة احتياطية (JSON)</button>
        <label className="btn soft">{busy ? <span className="spinner dark" /> : '⬆'} استعادة من نسخة احتياطية<input type="file" accept=".json,application/json" hidden onChange={restore} /></label>
      </div>
      <p className="muted" style={{ marginTop: 14 }}>لتصدير البيانات بصيغة Excel استخدمي زر «تصدير» في تبويب الإحصائيات.</p>
      {toastNode}
    </section>
  );
}
