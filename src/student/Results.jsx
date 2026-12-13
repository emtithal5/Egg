import React, { useEffect, useRef, useState } from 'react';
import { motion, animate, useInView } from 'framer-motion';
import { ar, pct } from '../format.js';
import { requiredForTarget } from '../../core/grades.js';
import { TOOL_ART, Star, Crown, Medal, Bouquet, Bloom, Flower, Leaf, Sparkle } from '../ui/Art.jsx';
import AchievementCard, { downloadCard } from './AchievementCard.jsx';

function useCountUp(value, { duration = 1.6, start = true, decimals = 1 } = {}) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!start || value == null) return;
    const c = animate(0, value, { duration, ease: [0.2, 0.8, 0.2, 1], onUpdate: (x) => setV(Math.round(x * 10 ** decimals) / 10 ** decimals) });
    return () => c.stop();
  }, [value, start, duration, decimals]);
  return v;
}

function Ring({ value, max, size = 290, stroke = 22, children, colors = ['#9c86cf', '#e7a9bd', '#D8B978'] }) {
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  const id = useRef('rg' + Math.random().toString(36).slice(2, 8)).current;
  return (
    <div className="ring-wrap">
      <svg viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={colors[0]} /><stop offset=".55" stopColor={colors[1]} /><stop offset="1" stopColor={colors[2]} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="rgba(255,255,255,.55)" stroke="rgba(229,221,245,.9)" strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - Math.min(1, value / max)) }}
          transition={{ duration: 1.6, ease: [0.2, 0.8, 0.2, 1], delay: 0.2 }} style={{ filter: 'drop-shadow(0 6px 10px rgba(85,70,99,.2))' }} />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  );
}

function MiniRing({ ratio, label }) {
  const r = 42, C = 2 * Math.PI * r;
  return (
    <div className="mini-ring">
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(229,221,245,.95)" strokeWidth="10" />
        <motion.circle cx="50" cy="50" r={r} fill="none" stroke="#9c86cf" strokeWidth="10" strokeLinecap="round" strokeDasharray={C}
          animate={{ strokeDashoffset: C * (1 - Math.min(1, Math.max(0, ratio))) }} initial={false} transition={{ duration: 0.6 }} />
      </svg>
      <span>{label}</span>
    </div>
  );
}

function Section({ children, delay = 0 }) {
  return (
    <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7, delay, ease: [0.2, 0.8, 0.2, 1] }}>
      {children}
    </motion.section>
  );
}

/* ───── الاحتفال ───── */
const CELEB = {
  crown: { Art: Crown, phrase: 'حصاد استثنائي', badge: true },
  medal: { Art: Medal, phrase: 'تميّز يستحق الفخر' },
  bouquet: { Art: Bouquet, phrase: 'أحسنتِ يا مبدعة' },
  bloom: { Art: Bloom, phrase: 'ما زالت فرص التألق أمامكِ' },
};

function Celebration({ level, complete }) {
  const c = CELEB[level] || CELEB.bloom;
  const [open, setOpen] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setOpen(1), 500);
    if (level === 'crown' || level === 'medal') {
      import('canvas-confetti').then(({ default: confetti }) => {
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
        const colors = ['#D8B978', '#F4D6DF', '#E5DDF5', '#DCEBDD', '#f7e3b1'];
        const shoot = (o) => confetti({ disableForReducedMotion: true, colors, scalar: 0.9, ticks: 220, ...o });
        if (level === 'crown') {
          shoot({ particleCount: 90, spread: 80, origin: { y: 0.35 } });
          setTimeout(() => shoot({ particleCount: 50, angle: 60, spread: 60, origin: { x: 0, y: 0.6 } }), 300);
          setTimeout(() => shoot({ particleCount: 50, angle: 120, spread: 60, origin: { x: 1, y: 0.6 } }), 500);
          setTimeout(() => shoot({ particleCount: 40, spread: 120, shapes: ['star'], origin: { y: 0.3 } }), 900);
        } else {
          shoot({ particleCount: 45, spread: 70, shapes: ['star'], origin: { y: 0.35 } });
        }
      });
    }
    return () => clearTimeout(t);
  }, [level]);
  if (!complete) return null;
  return (
    <motion.div className="glass celebrate" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3, type: 'spring', stiffness: 120, damping: 14 }}>
      {(level === 'crown' || level === 'medal') && [[8, 20], [88, 18], [18, 70], [80, 72], [50, 6]].map(([x, y], i) => (
        <motion.div key={i} style={{ position: 'absolute', left: `${x}%`, top: `${y}%` }} animate={{ opacity: [0.2, 1, 0.2], rotate: [0, 30, 0], scale: [0.8, 1.2, 0.8] }} transition={{ repeat: Infinity, duration: 2.2 + i * 0.3, delay: i * 0.2 }}>
          <Star size={18} />
        </motion.div>
      ))}
      <motion.div className="art" initial={{ y: -20, rotate: -10 }} animate={{ y: [0, -6, 0], rotate: 0 }} transition={{ y: { repeat: Infinity, duration: 3 }, rotate: { duration: 0.8 } }}>
        {level === 'bloom' ? <Bloom size={120} open={open} /> : <c.Art size={120} />}
      </motion.div>
      <div className="phrase">{c.phrase}</div>
      {c.badge && <div className="badge-full"><Star size={18} color="#fff3cf" /> الدرجة الكاملة</div>}
    </motion.div>
  );
}

/* ───── حاسبة الطموح ───── */
function Calculator({ total }) {
  const [target, setTarget] = useState(Math.min(95, Math.floor(total + 60)));
  const [typed, setTyped] = useState(String(Math.min(95, Math.floor(total + 60))));
  const r = requiredForTarget(total, target);
  const quick = [70, 80, 85, 90, 95, 100];
  const set = (v) => { const n = Math.max(0, Math.min(100, Math.round(v * 2) / 2)); setTarget(n); setTyped(String(n)); };
  return (
    <div className="glass calc">
      <div className="chips" role="group" aria-label="أهداف سريعة">
        {quick.map((q) => <button key={q} className={`chip ${target === q ? 'on' : ''}`} onClick={() => set(q)}>{ar(q)}</button>)}
      </div>
      <input className="range" type="range" min="0" max="100" step="0.5" value={target} aria-label="الدرجة المستهدفة من ١٠٠"
        onChange={(e) => set(Number(e.target.value))} />
      <div className="range-labels"><span>{ar(0)}</span><span>{ar(50)}</span><span>{ar(100)}</span></div>
      <div className="target-input">
        <label htmlFor="target">أو اكتبي هدفكِ:</label>
        <input id="target" className="input" inputMode="decimal" value={typed}
          onChange={(e) => { setTyped(e.target.value); const n = Number(String(e.target.value).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace('٫', '.')); if (!Number.isNaN(n) && e.target.value !== '') setTarget(Math.max(0, Math.min(100, n))); }} />
        <span>/ {ar(100)}</span>
      </div>
      <motion.div className="calc-result" key={r.kind} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        {r.kind === 'need' && (
          <>
            <MiniRing ratio={r.ratio} label={pct(Math.round(r.ratio * 100))} />
            <div>
              <div className="muted">هدفكِ: <b>{ar(target)}</b> من {ar(100)}</div>
              <div style={{ fontWeight: 700 }}>تحتاجين إلى</div>
              <div className="big">{ar(r.need)} <small>/ {ar(60)}</small></div>
              <div style={{ fontWeight: 700 }}>في الاختبار النهائي</div>
            </div>
          </>
        )}
        {r.kind === 'over' && (
          <p style={{ margin: 0, fontWeight: 700, lineHeight: 2 }}>
            أعلى مجموع يمكنكِ تحقيقه هو <b>{ar(r.maxPossible)}</b> من {ar(100)}، وهو إنجاز جميل يستحق أن تسعي إليه بكل طموحكِ. 🌟
          </p>
        )}
        {r.kind === 'achieved' && (
          <p style={{ margin: 0, fontWeight: 700, lineHeight: 2 }}>
            لقد حصدتِ بالفعل ما يعادل هذا الهدف عدديًا ({ar(total)} درجة) 🌷<br />
            لكن الاختبار النهائي يبقى خطوة أساسية لإتمام رحلتكِ، فاستعدي له جيدًا وارفعي سقف طموحكِ!
          </p>
        )}
      </motion.div>
    </div>
  );
}

/* ───── ماذا لو؟ ───── */
function Simulator({ total }) {
  const [exam, setExam] = useState(50);
  const sum = Math.round((total + exam) * 100) / 100;
  const vibe = sum >= 95 ? 'نتيجة مذهلة تليق بكِ! 🌟' : sum >= 85 ? 'رائع! أنتِ في طريق التميّز ✨' : sum >= 70 ? 'جميل، ومع قليل من الجهد ستصلين أعلى 💪' : 'كل درجة إضافية تصنع فرقًا، ابدئي الآن 🌱';
  return (
    <div className="glass calc">
      <motion.div className="sim-circle" animate={{ scale: [1, 1.03, 1] }} transition={{ duration: 0.4 }} key={Math.round(sum)}>
        <div className="v">{ar(sum)}</div>
        <div className="of">من {ar(100)}</div>
        <Sparkle size={18} style={{ position: 'absolute', top: '14%', right: '18%' }} />
        <Sparkle size={12} color="#c9b6ea" style={{ position: 'absolute', bottom: '18%', left: '16%' }} />
      </motion.div>
      <p style={{ textAlign: 'center', fontWeight: 800, margin: '4px 0 0' }}>{vibe}</p>
      <input className="range" type="range" min="0" max="60" step="0.5" value={exam} aria-label="درجة الاختبار النهائي المتوقعة"
        onChange={(e) => setExam(Number(e.target.value))} />
      <div className="range-labels"><span>{ar(0)}</span><span>{ar(30)}</span><span>{ar(60)}</span></div>
      <div className="sim-rows">
        <div>أعمال الفصل<b>{ar(total)} / {ar(40)}</b></div>
        <div>النهائي المتوقع<b>{ar(exam)} / {ar(60)}</b></div>
      </div>
      <p className="disclaimer">هذه محاكاة تقديرية فقط، ولا تُحفظ ضمن درجاتكِ الرسمية.</p>
    </div>
  );
}

/* ───── رسالة المعلمة ───── */
function Letter({ result, settings }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [n, setN] = useState(0);
  const text = result.message;
  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setN(text.length); return; }
    const id = setInterval(() => setN((x) => { if (x >= text.length) { clearInterval(id); return x; } return x + 2; }), 28);
    return () => clearInterval(id);
  }, [inView, text]);
  const done = n >= text.length;
  return (
    <div className="letter" ref={ref}>
      <div className="corner" style={{ top: -8, right: -8 }}><Flower size={64} /><div style={{ position: 'absolute', top: 40, right: 44 }}><Leaf size={34} /></div></div>
      <div className="corner" style={{ bottom: -10, left: -10, transform: 'rotate(180deg)' }}><Flower size={52} petal="#E5DDF5" /></div>
      <Star size={16} style={{ position: 'absolute', top: 22, left: 26 }} />
      <h3>رسالة من معلمتكِ 💌</h3>
      <div className="msg" aria-label={text}>
        <span aria-hidden="true">{text.slice(0, n)}</span>{!done && <span className="caret" aria-hidden="true" />}
      </div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: done ? 1 : 0 }} transition={{ duration: 0.8 }}>
        <div className="closing">{settings.closingLine}</div>
        <div className="sign">
          <div className="a">{settings.signatureLine}</div>
          <div className="b">معلمتكِ {settings.teacherName} 🤍</div>
        </div>
        <div className="verse">
          <div className="v">{settings.verse}</div>
          <div className="r">{settings.verseRef}</div>
        </div>
      </motion.div>
    </div>
  );
}

export default function Results({ result, settings, onHome, preview }) {
  const ringRef = useRef(null);
  const complete = result.complete;
  const shown = complete ? result.total : result.recordedTotal;
  const count = useCountUp(shown, { duration: 1.6 });
  const pctCount = useCountUp(result.percent, { duration: 1.6, decimals: 2 });
  const [saving, setSaving] = useState(null);
  const [toast, setToast] = useState(null);
  const cardRef = useRef(null);

  async function save(kind) {
    setSaving(kind);
    try { await downloadCard(cardRef.current, kind, result.firstName); setToast('تم حفظ بطاقة إنجازكِ 🌷'); }
    catch (e) { console.error(e); setToast('تعذّر إنشاء البطاقة، حاولي مجددًا.'); }
    finally { setSaving(null); setTimeout(() => setToast(null), 3000); }
  }

  return (
    <main className="page" style={{ paddingTop: 14 }}>
      <div className="topbar">
        <span className="pill">{settings.subject} • {settings.grade}</span>
        <button className="btn soft small" onClick={onHome}>العودة للرئيسية</button>
      </div>
      <div className="results">
        <motion.div className="greet" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1>أهلًا بمبدعتنا، {result.firstName} 🌷</h1>
          <div className="full">{result.fullName}</div>
          {result.section && <span className="pill" style={{ marginTop: 8 }}>الشعبة: {result.section}</span>}
        </motion.div>

        <Celebration level={result.celebration} complete={complete} />

        <h2 className="section-title">هذا حصاد جهدكِ حتى الآن</h2>
        <div ref={ringRef}>
          <Ring value={shown} max={40}>
            <div className="ring-big">{ar(count)}<small> / {ar(40)}</small></div>
            {complete ? (
              <>
                <div className="ring-pct">{pct(pctCount)}</div>
                <div className="ring-lbl">نسبة إنجازكِ في أعمال الفصل</div>
              </>
            ) : <div className="ring-lbl" style={{ marginTop: 8 }}>مجموع ما رُصد حتى الآن</div>}
          </Ring>
        </div>

        {complete ? (
          <>
            <div className="stat-row">
              {[
                ['s1', `${ar(result.total)} درجة`, 'حصدتِها باجتهادكِ'],
                ['s2', `${ar(60)} درجة`, 'بانتظاركِ في الاختبار النهائي'],
                ['s3', `${ar(result.maxPossible)} من ${ar(100)}`, 'أعلى مجموع يمكنكِ تحقيقه'],
              ].map(([c, b, s], i) => (
                <motion.div key={c} className={`stat ${c}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.12 }}>
                  <b>{b}</b><span>{s}</span>
                </motion.div>
              ))}
            </div>
            <div className="glass journey">
              <div className="journey-head"><span>رحلتكِ نحو المئة</span><span>{ar(100)} درجة</span></div>
              <div className="journey-bar" role="img" aria-label={`محقق ${result.total}، متاح في النهائي 60، مفقود ${result.lost}`}>
                <motion.div className="seg-a" initial={{ width: 0 }} animate={{ width: `${result.total}%` }} transition={{ duration: 1.2, delay: 0.4 }} />
                <motion.div className="seg-f" initial={{ width: 0 }} animate={{ width: '60%' }} transition={{ duration: 1.2, delay: 0.9 }} />
                <motion.div className="seg-l" initial={{ width: 0 }} animate={{ width: `${result.lost}%` }} transition={{ duration: 0.8, delay: 1.5 }} />
              </div>
              <div className="legend">
                <span><i style={{ background: 'var(--sage-deep)' }} />درجات محققة ({ar(result.total)})</span>
                <span><i style={{ background: 'var(--mauve-deep)' }} />متاحة في النهائي ({ar(60)})</span>
                {result.lost > 0 && <span><i style={{ background: 'var(--pink)' }} />فاتتكِ من أعمال الفصل ({ar(result.lost)})</span>}
              </div>
            </div>
            <p className="cheer">ما زالت أمامكِ ستون درجة، والكثير من الفرص للتألق. ✨</p>
          </>
        ) : (
          <div className="glass deferred" style={{ marginTop: 18 }}>
            <p style={{ margin: 0, fontWeight: 700 }}>بعض درجاتكِ لم تُرصد بعد 🌱</p>
            <p className="muted" style={{ margin: '6px 0 0' }}>ستظهر النسبة وأعلى مجموع ممكن وحاسبة الطموح فور اكتمال الرصد.</p>
          </div>
        )}

        <Section>
          <h2 className="section-title">تفاصيل إنجازكِ</h2>
          <div className="tools-grid">
            {result.items.map((it, i) => {
              const art = TOOL_ART[it.key] || TOOL_ART.quiz1;
              return (
                <motion.div key={it.key} className="glass tool" initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
                  <div className="icon" style={{ background: art.bg, boxShadow: 'inset 0 2px 0 rgba(255,255,255,.8), 0 8px 16px -8px rgba(85,70,99,.35)' }}><art.Icon /></div>
                  <div className="body">
                    <div className="name">{it.label}</div>
                    {it.score === null ? <div className="pending">لم تُرصد بعد</div> : (
                      <>
                        <div className="score">{ar(it.score)} <small>/ {ar(it.max)}</small></div>
                        <div className="mini-bar"><motion.div style={{ background: art.bar }} initial={{ width: 0 }} whileInView={{ width: `${(it.score / it.max) * 100}%` }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.2 + i * 0.08 }} /></div>
                      </>
                    )}
                  </div>
                  {it.full && <motion.div className="star" initial={{ scale: 0, rotate: -90 }} whileInView={{ scale: 1, rotate: 0 }} viewport={{ once: true }} transition={{ type: 'spring', delay: 0.6 + i * 0.08 }} title="الدرجة الكاملة"><Star size={26} /></motion.div>}
                </motion.div>
              );
            })}
          </div>
        </Section>

        {complete && (
          <>
            <Section>
              <h2 className="section-title">حاسبة الطموح 🎯</h2>
              <p className="section-sub">أخبريني عن هدفكِ، ولنكتشف معًا كم تحتاجين لتحقيقه.</p>
              <Calculator total={result.total} />
            </Section>
            <Section>
              <h2 className="section-title">ماذا لو؟ ✨</h2>
              <p className="section-sub">جرّبي توقّع درجتكِ في الاختبار النهائي، واكتشفي مجموعكِ المتوقع.</p>
              <Simulator total={result.total} />
            </Section>
          </>
        )}

        <Section>
          <div style={{ marginTop: 42 }}><Letter result={result} settings={settings} /></div>
        </Section>

        <div className="actions">
          <button className="btn gold" onClick={() => save('png')} disabled={!!saving}>{saving === 'png' ? <span className="spinner dark" /> : '🌷'} احتفظي بإنجازكِ (صورة)</button>
          <button className="btn soft" onClick={() => save('pdf')} disabled={!!saving}>{saving === 'pdf' ? <span className="spinner dark" /> : '📄'} PDF</button>
          <button className="btn" onClick={onHome}>العودة للرئيسية</button>
        </div>
        {!preview && <p className="disclaimer">حفاظًا على خصوصيتكِ تُمسح النتيجة تلقائيًا بعد دقيقتين من عدم النشاط.</p>}
      </div>
      <div className="card-export" aria-hidden="true"><AchievementCard ref={cardRef} result={result} settings={settings} /></div>
      {toast && <motion.div className="toast" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>{toast}</motion.div>}
    </main>
  );
}
