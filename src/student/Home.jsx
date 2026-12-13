import React, { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../api.js';
import { WaxSeal, Flower, Leaf, Microscope, Books, DNA, Star, Sparkle, PlantCell, Chromosome } from '../ui/Art.jsx';

const STEP_TEXT = {
  extra: {
    msg: 'يبدو أن هناك مبدعة أخرى تحمل اسمكِ، ساعدينا لنتعرّف عليكِ أكثر 💗',
    label: 'اكتبي اسم القبيلة أو اسم الأب والجد',
    ph: 'مثال: العطابية  —  أو: محمد علي',
  },
  full: {
    msg: 'ما زال هناك تشابه في الأسماء 🌸 اكتبي اسمكِ الكامل مع القبيلة لنصل إليكِ بدقة.',
    label: 'الاسم الكامل مع القبيلة',
    ph: 'مثال: مريم بنت محمد بن علي العطابية',
  },
  section: {
    msg: 'خطوة أخيرة 🌷 اختاري شعبتكِ لنتأكد أن هذه رسالتكِ.',
    label: 'الشعبة',
  },
};

export function Hero({ settings }) {
  return (
    <header style={{ width: '100%' }}>
      <p className="school-name">{settings.schoolName}</p>
      <div className="hero">
        <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <span className="shine">{settings.siteTitle}</span>
        </motion.h1>
        <motion.p className="subtitle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}>{settings.siteSubtitle}</motion.p>
        <motion.div className="subject-chip" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          {settings.subject} <i /> {settings.grade}
        </motion.div>
        <motion.p className="tagline" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}>«{settings.tagline}»</motion.p>
      </div>
    </header>
  );
}

function Scene() {
  const bob = (d, y = 8, dur = 5) => ({ animate: { y: [0, -y, 0] }, transition: { duration: dur, repeat: Infinity, ease: 'easeInOut', delay: d } });
  return (
    <div className="scene" aria-hidden="true">
      <motion.div style={{ left: '2%', bottom: '6%' }} {...bob(0.3, 6, 6)}><Books size={118} /></motion.div>
      <motion.div style={{ right: '0%', bottom: '8%' }} {...bob(1, 7, 6.5)}><Microscope size={112} /></motion.div>
      <motion.div style={{ right: '6%', top: '2%' }} {...bob(0.6, 10, 7)}><DNA width={40} height={104} /></motion.div>
      <motion.div style={{ left: '4%', top: '8%' }} {...bob(1.4, 9, 6)}><PlantCell size={60} /></motion.div>
      <motion.div style={{ left: '30%', top: '-2%' }} {...bob(2, 6, 5)}><Chromosome size={34} /></motion.div>
      {/* الظرف المغلق */}
      <motion.div style={{ left: '50%', top: '50%', width: '58%', x: '-50%', y: '-50%' }}
        animate={{ y: ['-50%', '-54%', '-50%'], rotate: [-2, 1.5, -2] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
        <ClosedEnvelope />
      </motion.div>
      <div style={{ left: '20%', top: '62%' }}><Flower size={42} /></div>
      <div style={{ right: '22%', top: '66%' }}><Flower size={32} petal="#E5DDF5" /></div>
      <div style={{ left: '14%', top: '50%' }}><Leaf size={36} /></div>
      <div style={{ right: '16%', top: '50%' }}><Leaf size={30} flip /></div>
      {[[24, 16, 18], [76, 30, 14], [62, 6, 12], [40, 86, 14], [88, 74, 10]].map(([x, y, s], i) => (
        <motion.div key={i} style={{ left: `${x}%`, top: `${y}%` }} animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.15, 0.8], rotate: [0, 20, 0] }} transition={{ duration: 2.8 + i * 0.5, repeat: Infinity, delay: i * 0.4 }}>
          {i % 2 ? <Sparkle size={s} /> : <Star size={s} />}
        </motion.div>
      ))}
    </div>
  );
}

export function ClosedEnvelope() {
  return (
    <svg viewBox="0 0 220 150" width="100%" style={{ overflow: 'visible', filter: 'drop-shadow(0 22px 28px rgba(85,70,99,.28))' }}>
      <defs>
        <linearGradient id="ce1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fbe7ee" /><stop offset="1" stopColor="#eec3d1" /></linearGradient>
        <linearGradient id="ce2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6f9" /><stop offset="1" stopColor="#f4d6df" /></linearGradient>
        <linearGradient id="ce3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f7e3ea" /><stop offset="1" stopColor="#e8bfcd" /></linearGradient>
      </defs>
      <rect x="4" y="8" width="212" height="138" rx="16" fill="url(#ce1)" />
      <path d="M4 136L96 74q14-10 28 0l92 62v-2q0 12-16 12H20Q4 146 4 132z" fill="url(#ce3)" />
      <path d="M4 22q0-14 16-14h180q16 0 16 14L124 92q-14 10-28 0z" fill="url(#ce2)" stroke="#fff" strokeOpacity=".8" strokeWidth="1.5" />
      <WaxSeal x={80} y={62} size={60} />
    </svg>
  );
}

export default function Home({ settings, onFound, initialNotice }) {
  const [first, setFirst] = useState('');
  const [extra, setExtra] = useState('');
  const [full, setFull] = useState('');
  const [section, setSection] = useState('');
  const [sections, setSections] = useState([]);
  const [step, setStep] = useState('first');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(initialNotice || null);
  const extraRef = useRef(null);

  useEffect(() => { if (step !== 'first') setTimeout(() => extraRef.current?.focus(), 350); }, [step]);

  const resetSteps = () => { setStep('first'); setExtra(''); setFull(''); setSection(''); };

  async function submit(e) {
    e.preventDefault();
    if (!first.trim()) { setNotice({ tone: 'pink', text: 'اكتبي اسمكِ الأول أولًا 🌷' }); return; }
    setBusy(true); setNotice(null);
    try {
      const d = await api('search', { method: 'POST', body: { first, extra: step !== 'first' ? extra : '', full: ['full', 'section'].includes(step) ? full : '', section: step === 'section' ? section : '' } });
      if (d.status === 'found') return onFound(d.result);
      if (d.status === 'need') {
        if (d.sections) setSections(d.sections);
        setStep(d.step);
        setNotice({ tone: 'pink', text: STEP_TEXT[d.step].msg });
      } else if (d.status === 'not_found') {
        setNotice({ tone: 'mauve', text: 'لم نعثر على اسمكِ يا جميلتي، تأكدي من كتابته وحاولي مجددًا.' });
      } else if (d.status === 'ambiguous') {
        setNotice({ tone: 'gold', text: 'لم نتمكن من التعرّف على سجلكِ بدقة 🤍 فضلًا راجعي معلمتكِ لتساعدكِ.' });
      } else if (d.status === 'closed') {
        setNotice({ tone: 'gold', text: d.message || settings.closedMessage });
      } else if (d.status === 'link_only') {
        setNotice({ tone: 'gold', text: 'نتيجتكِ متاحة عبر الرابط الشخصي الذي ترسله لكِ معلمتكِ 💌' });
      } else {
        setNotice({ tone: 'pink', text: 'اكتبي اسمكِ الأول بشكل صحيح.' });
      }
    } catch (err) {
      setNotice({ tone: 'pink', text: err.status === 429 ? 'محاولات كثيرة متتالية، انتظري بضع دقائق ثم حاولي مجددًا.' : err.message });
    } finally { setBusy(false); }
  }

  const nameOnly = settings.accessMode !== 'link';

  return (
    <main className="page">
      <Hero settings={settings} />
      <Scene />
      <motion.section className="glass search-card" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.7 }}>
        <h2>مرحبًا بمبدعتي،<span>حان وقت اكتشاف ثمرة اجتهادكِ</span></h2>
        {nameOnly ? (
          <form onSubmit={submit} noValidate autoComplete="off">
            <div className="field">
              <label htmlFor="first" className="sr-only" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>الاسم الأول</label>
              <input id="first" className="input" placeholder="اكتبي اسمكِ الأول هنا" value={first} maxLength={60}
                autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="go"
                onChange={(e) => { setFirst(e.target.value); if (step !== 'first') resetSteps(); setNotice(null); }} />
            </div>
            <AnimatePresence>
              {step !== 'first' && (
                <motion.div key="extra" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
                  <div className="field">
                    <label htmlFor="extra">{STEP_TEXT.extra.label}</label>
                    <input id="extra" ref={step === 'extra' ? extraRef : null} className="input" placeholder={STEP_TEXT.extra.ph} value={extra} maxLength={100}
                      autoComplete="off" spellCheck={false} onChange={(e) => { setExtra(e.target.value); if (step !== 'extra') { setStep('extra'); setFull(''); setSection(''); } }} />
                  </div>
                </motion.div>
              )}
              {(step === 'full' || step === 'section') && (
                <motion.div key="full" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
                  <div className="field">
                    <label htmlFor="full">{STEP_TEXT.full.label}</label>
                    <input id="full" ref={step === 'full' ? extraRef : null} className="input" placeholder={STEP_TEXT.full.ph} value={full} maxLength={160}
                      autoComplete="off" spellCheck={false} onChange={(e) => { setFull(e.target.value); if (step === 'section') { setStep('full'); setSection(''); } }} />
                  </div>
                </motion.div>
              )}
              {step === 'section' && (
                <motion.div key="section" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
                  <div className="field">
                    <label htmlFor="section">{STEP_TEXT.section.label}</label>
                    <select id="section" ref={extraRef} className="select" value={section} onChange={(e) => setSection(e.target.value)}>
                      <option value="">اختاري شعبتكِ</option>
                      {sections.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <AnimatePresence mode="wait">
              {notice && (
                <motion.div key={notice.text} className={`notice ${notice.tone}`} role="status" aria-live="polite"
                  initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{notice.text}</motion.div>
              )}
            </AnimatePresence>
            <button className="btn block" type="submit" disabled={busy}>
              {busy ? <><span className="spinner" /> نبحث عن رسالتكِ…</> : <>اكتشفي إنجازكِ ✨</>}
            </button>
          </form>
        ) : (
          <div className="notice gold">نتيجتكِ متاحة عبر الرابط الشخصي الذي ترسله لكِ معلمتكِ 💌</div>
        )}
      </motion.section>
      <footer className="signature">
        <div className="s1">بكل حب،</div>
        <div className="s2">{settings.teacherName}</div>
      </footer>
    </main>
  );
}
