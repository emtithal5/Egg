import React, { useEffect, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Background from '../ui/Decor.jsx';
import { useSettings } from '../useSettings.js';
import { api } from '../api.js';
import Home from './Home.jsx';
import Envelope from './Envelope.jsx';
import Results from './Results.jsx';
import { useInactivity } from './useInactivity.js';
import { navigate } from '../router.js';
import { Flower } from '../ui/Art.jsx';

const fade = { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -14, filter: 'blur(4px)' }, transition: { duration: 0.55, ease: [0.2, 0.8, 0.2, 1] } };

export default function StudentApp({ token }) {
  const { settings, loaded } = useSettings();
  // النتيجة تُحفظ في الذاكرة فقط — لا تخزين محلي
  const [result, setResult] = useState(null);
  const [phase, setPhase] = useState(token ? 'loading' : 'home');
  const [notice, setNotice] = useState(null);

  const loadByToken = useCallback(() => {
    setPhase('loading');
    api('result', { query: { t: token } })
      .then((d) => {
        if (d.status === 'found') { setResult(d.result); setPhase('envelope'); }
        else { setNotice({ tone: 'gold', text: d.message || settings.closedMessage }); setPhase('message'); }
      })
      .catch((e) => {
        const text = e.status === 404 ? 'هذا الرابط غير صالح، تأكدي منه أو راجعي معلمتكِ 🤍'
          : e.status === 403 ? 'الروابط الشخصية غير مفعّلة حاليًا، يمكنكِ البحث باسمكِ من الصفحة الرئيسية.'
          : e.status === 429 ? 'محاولات كثيرة، انتظري قليلًا ثم حاولي مجددًا.' : e.message;
        setNotice({ tone: 'pink', text }); setPhase('message');
      });
  }, [token, settings.closedMessage]);

  useEffect(() => { if (token) loadByToken(); /* eslint-disable-next-line */ }, [token]);

  const goHome = useCallback((msg) => {
    setResult(null);
    window.scrollTo({ top: 0 });
    if (token) { setNotice(msg ? { tone: 'mauve', text: msg } : null); setPhase(msg ? 'expired' : 'home'); if (!msg) navigate('/'); }
    else { setNotice(msg ? { tone: 'mauve', text: msg } : null); setPhase('home'); }
  }, [token]);

  useInactivity(!!result && (phase === 'results' || phase === 'envelope'), settings.inactivitySeconds || 120,
    () => goHome('انتهت الجلسة ومُسحت النتيجة حفاظًا على خصوصيتكِ 🤍'));

  return (
    <>
      <Background decorations={settings.showDecorations !== false} />
      <AnimatePresence mode="wait">
        {phase === 'home' && (
          <motion.div key="home" {...fade}>
            <Home settings={settings} loaded={loaded} initialNotice={notice}
              onFound={(r) => { setNotice(null); setResult(r); setPhase('envelope'); }} />
          </motion.div>
        )}
        {phase === 'loading' && (
          <motion.div key="loading" {...fade} className="envelope-stage">
            <div className="spinner dark" /><p className="muted">نجهّز رسالتكِ…</p>
          </motion.div>
        )}
        {(phase === 'message' || phase === 'expired') && (
          <motion.div key="msg" {...fade} className="envelope-stage">
            <Flower size={70} />
            <div className="glass card" style={{ maxWidth: 440, marginTop: 16 }}>
              <p style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>{notice?.text}</p>
              <div className="actions">
                {phase === 'expired' && token && <button className="btn" onClick={loadByToken}>إعادة فتح رسالتي 💌</button>}
                <button className="btn soft" onClick={() => { setNotice(null); navigate('/'); }}>الصفحة الرئيسية</button>
              </div>
            </div>
          </motion.div>
        )}
        {phase === 'envelope' && result && (
          <motion.div key="env" {...fade}>
            <Envelope firstName={result.firstName} onOpened={() => setPhase('results')} />
          </motion.div>
        )}
        {phase === 'results' && result && (
          <motion.div key="res" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}>
            <Results result={result} settings={settings} onHome={() => goHome(null)} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
