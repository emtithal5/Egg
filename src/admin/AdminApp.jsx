import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import Background from '../ui/Decor.jsx';
import { api } from '../api.js';
import { navigate } from '../router.js';
import { applyTheme } from '../useSettings.js';
import Stats from './Stats.jsx';
import Students from './Students.jsx';
import Import from './Import.jsx';
import Publish from './Publish.jsx';
import SettingsTab from './SettingsTab.jsx';
import Links from './Links.jsx';
import Backup from './Backup.jsx';
import Envelope from '../student/Envelope.jsx';
import Results from '../student/Results.jsx';
import { publicSettings } from '../../core/defaults.js';
import { WaxSeal } from '../ui/Art.jsx';

const TABS = [
  ['stats', 'الإحصائيات'], ['students', 'الطالبات'], ['import', 'استيراد Excel'], ['publish', 'نشر النتائج'],
  ['links', 'الروابط و QR'], ['settings', 'الإعدادات'], ['backup', 'النسخ الاحتياطي'],
];

export function useToast() {
  const [t, setT] = useState(null);
  const show = useCallback((text) => { setT(text); setTimeout(() => setT(null), 3200); }, []);
  const node = t ? <motion.div className="toast" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>{t}</motion.div> : null;
  return [show, node];
}

function Login({ onDone }) {
  const [u, setU] = useState(__DEMO__ ? 'demo' : '');
  const [p, setP] = useState(__DEMO__ ? 'demo1234' : '');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setErr('');
    try { await api('admin/login', { method: 'POST', body: { username: u, password: p } }); onDone(); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  }
  return (
    <main className="page" style={{ justifyContent: 'center' }}>
      <motion.form className="glass search-card" onSubmit={submit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div style={{ display: 'grid', placeItems: 'center' }}><WaxSeal size={64} /></div>
        <h2 style={{ marginTop: 8 }}>لوحة تحكم المعلمة<span>حصاد جهدي</span></h2>
        {__DEMO__ && <div className="notice gold">نسخة تجريبية: اسم المستخدم demo وكلمة المرور demo1234</div>}
        <div className="field"><label htmlFor="u">اسم المستخدم</label><input id="u" className="input" value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" dir="ltr" /></div>
        <div className="field"><label htmlFor="p">كلمة المرور</label><input id="p" type="password" className="input" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" dir="ltr" /></div>
        {err && <div className="notice pink" role="alert">{err}</div>}
        <button className="btn block" disabled={busy}>{busy ? <span className="spinner" /> : 'دخول'}</button>
        <p className="muted" style={{ marginTop: 14 }}><a href={__DEMO__ ? '#/' : '/'} style={{ color: 'inherit' }}>العودة لواجهة الطالبات</a></p>
      </motion.form>
    </main>
  );
}

function Preview({ id, settings }) {
  const [data, setData] = useState(null);
  const [phase, setPhase] = useState('envelope');
  const [err, setErr] = useState('');
  useEffect(() => { api('admin/preview', { query: { id } }).then(setData).catch((e) => setErr(e.message)); }, [id]);
  const back = () => navigate('/admin');
  return (
    <>
      <div className="preview-banner">
        <span>👁 وضع المعاينة — هكذا ستظهر التجربة للطالبة {data && !data.visible && '(النتيجة غير منشورة لها حاليًا)'}</span>
        <button onClick={() => setPhase('envelope')}>إعادة فتح الظرف</button>
        <button onClick={back}>العودة للوحة التحكم</button>
      </div>
      {err && <div className="page"><div className="notice pink">{err}</div></div>}
      {data && phase === 'envelope' && <Envelope firstName={data.result.firstName} onOpened={() => setPhase('results')} />}
      {data && phase === 'results' && <Results result={data.result} settings={publicSettings(settings)} onHome={back} preview />}
    </>
  );
}

export default function AdminApp({ path }) {
  const [state, setState] = useState('loading');
  const [settings, setSettings] = useState(null);
  const [tab, setTab] = useState('stats');
  const [version, setVersion] = useState(0);

  const load = useCallback(async () => {
    try {
      await api('admin/me');
      const s = await api('admin/settings');
      setSettings(s.settings); applyTheme(s.settings.theme); setState('in');
    } catch { setState('out'); }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { document.title = 'لوحة تحكم المعلمة | حصاد جهدي'; }, []);

  const refresh = () => setVersion((v) => v + 1);
  const onSettings = (s) => { setSettings(s); applyTheme(s.theme); refresh(); };

  if (state === 'loading') return <><Background decorations={false} /><div className="page" style={{ justifyContent: 'center' }}><div className="spinner dark" /></div></>;
  if (state === 'out') return <><Background /><Login onDone={load} /></>;

  const pm = path.match(/^\/admin\/preview\/(.+)$/);
  if (pm) return <><Background /><Preview id={decodeURIComponent(pm[1])} settings={settings} /></>;

  const common = { settings, onSettings, refresh, version, setTab };
  return (
    <>
      <Background decorations={false} />
      <main className="page" style={{ alignItems: 'stretch' }}>
        <div className="admin">
          <header className="glass admin-head">
            <div className="row" style={{ gap: 12 }}>
              <WaxSeal size={44} />
              <div>
                <h1>لوحة تحكم المعلمة</h1>
                <div className="muted">{settings.siteTitle} • {settings.subject} • {settings.grade}</div>
              </div>
            </div>
            <div className="row">
              <span className={`tag ${settings.published ? 'sage' : settings.publishedSections.length ? 'gold' : 'pink'}`}>
                {settings.published ? 'النتائج منشورة' : settings.publishedSections.length ? 'منشورة لشعب محددة' : 'النتائج مخفية'}
              </span>
              <a className="btn soft small" href={__DEMO__ ? '#/' : '/'} target="_blank" rel="noreferrer">واجهة الطالبات ↗</a>
              <button className="btn soft small" onClick={async () => { await api('admin/logout', { method: 'POST' }); setState('out'); }}>تسجيل الخروج</button>
            </div>
          </header>
          {__DEMO__ && <div className="notice gold">هذه نسخة معاينة تعمل داخل المتصفح ببيانات وهمية؛ أي تعديل يُفقد عند إعادة تحميل الصفحة.</div>}
          <nav className="glass tabs" role="tablist">
            {TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{l}</button>)}
          </nav>
          {tab === 'stats' && <Stats {...common} />}
          {tab === 'students' && <Students {...common} />}
          {tab === 'import' && <Import {...common} />}
          {tab === 'publish' && <Publish {...common} />}
          {tab === 'links' && <Links {...common} />}
          {tab === 'settings' && <SettingsTab {...common} />}
          {tab === 'backup' && <Backup {...common} />}
        </div>
      </main>
    </>
  );
}
