import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { WaxSeal, Sparkle, Star, Flower, Leaf } from '../ui/Art.jsx';

// تسلسل فتح الظرف (بالمللي ثانية) — المجموع قرابة ٢٫٨ ثانية
const T = { shake: 0, glow: 320, seal: 760, flap: 1120, card: 1680, expand: 2350, done: 2800 };

export default function Envelope({ firstName, onOpened }) {
  const [phase, setPhase] = useState('idle');
  const timers = useRef([]);
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function open() {
    if (phase !== 'idle') return;
    if (reduce) { setPhase('card'); timers.current.push(setTimeout(onOpened, 600)); return; }
    for (const [p, t] of Object.entries(T)) {
      timers.current.push(setTimeout(() => (p === 'done' ? onOpened() : setPhase(p)), t));
    }
  }

  const after = (p) => Object.keys(T).indexOf(phase) >= Object.keys(T).indexOf(p);
  const opened = after('flap');

  return (
    <main className="envelope-stage">
      <motion.p className="school-name" initial={{ opacity: 0 }} animate={{ opacity: phase === 'idle' ? 1 : 0.4 }}>رسالة خاصة من معلمتكِ</motion.p>
      <motion.div
        className="envelope-wrap" role="button" tabIndex={0} aria-label={`افتحي رسالتكِ يا ${firstName}`}
        onClick={open} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open())}
        initial={{ scale: 0.85, opacity: 0, rotate: -3 }}
        animate={
          phase === 'idle' ? { scale: 1, opacity: 1, rotate: [-1.5, 1.5, -1.5], y: [0, -8, 0], transition: { rotate: { repeat: Infinity, duration: 4 }, y: { repeat: Infinity, duration: 4 }, scale: { duration: 0.7 }, opacity: { duration: 0.7 } } }
            : phase === 'shake' ? { rotate: [0, -4, 4, -3, 2, 0], scale: 1.02, y: 0, opacity: 1, transition: { duration: 0.32 } }
              : phase === 'expand' ? { scale: 1.08, opacity: 0, y: 40, transition: { duration: 0.45 } }
                : { rotate: 0, scale: 1, y: 30, opacity: 1, transition: { duration: 0.5 } }
        }
      >
        <div className="env-back" />
        {/* البطاقة الورقية */}
        <motion.div className="env-letter" style={{ zIndex: after('card') ? 5 : 1 }}
          animate={after('expand') ? { y: '-62%', scale: 1.6, opacity: 0 } : after('card') ? { y: '-62%', scale: 1.05 } : { y: 0 }}
          transition={{ duration: after('expand') ? 0.45 : 0.6, ease: [0.2, 0.8, 0.2, 1] }}>
          <Flower size={30} />
          <div className="l-name">إلى {firstName}</div>
          <div className="l-sub">حصاد جهدكِ بين يديكِ ✨</div>
        </motion.div>
        {/* الجيب الأمامي */}
        <svg className="env-front" viewBox="0 0 400 276" preserveAspectRatio="none" style={{ zIndex: after('card') ? 4 : 2 }}>
          <defs>
            <linearGradient id="ef1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f9e1e9" /><stop offset="1" stopColor="#eab9c9" /></linearGradient>
            <linearGradient id="ef2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f6d9e3" /><stop offset="1" stopColor="#efc9d6" /></linearGradient>
          </defs>
          <path d="M0 22 L178 160 Q200 176 222 160 L400 22 L400 254 Q400 276 378 276 L22 276 Q0 276 0 254 Z" fill="url(#ef2)" />
          <path d="M0 276 L170 150 Q200 128 230 150 L400 276 Z" fill="url(#ef1)" />
        </svg>
        <motion.div className="env-text" animate={{ opacity: after('glow') ? 0 : 1 }}>
          <div className="to">إلى مبدعتي {firstName}</div>
          <div className="sub">رسالة تحمل ثمرة اجتهادكِ</div>
        </motion.div>
        {/* الغطاء */}
        <motion.div className="env-flap" style={{ zIndex: opened ? 0 : 3 }}
          animate={{ rotateX: opened ? 180 : 0 }} transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}>
          <svg viewBox="0 0 400 172" preserveAspectRatio="none">
            <defs><linearGradient id="efl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff4f7" /><stop offset="1" stopColor="#f2cfdb" /></linearGradient></defs>
            <path d="M0 22 Q0 0 22 0 L378 0 Q400 0 400 22 L222 160 Q200 176 178 160 Z" fill="url(#efl)" stroke="#fff" strokeWidth="2" />
          </svg>
        </motion.div>
        {/* الختم الذهبي */}
        <motion.div className="env-seal"
          animate={after('seal') ? { y: -90, x: 60, rotate: 40, scale: 1.2, opacity: 0 } : after('glow') ? { scale: [1, 1.15, 1.08] } : { scale: 1 }}
          transition={{ duration: after('seal') ? 0.5 : 0.45, ease: 'easeOut' }}>
          <WaxSeal size={64} glow={after('glow')} />
        </motion.div>
        {/* نجوم متناثرة */}
        {after('card') && Array.from({ length: 14 }).map((_, i) => {
          const a = (i / 14) * Math.PI * 2;
          const r = 120 + (i % 3) * 40;
          return (
            <motion.div key={i} style={{ position: 'absolute', left: '50%', top: '30%', zIndex: 6 }}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.3 }}
              animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r * 0.7, opacity: [0, 1, 0], scale: [0.3, 1, 0.6], rotate: 90 }}
              transition={{ duration: 1.1, ease: 'easeOut', delay: (i % 4) * 0.04 }}>
              {i % 2 ? <Star size={16 + (i % 3) * 4} /> : <Sparkle size={12 + (i % 3) * 3} color={i % 4 ? '#D8B978' : '#c9b6ea'} />}
            </motion.div>
          );
        })}
        <div style={{ position: 'absolute', right: -18, bottom: -14, zIndex: 7, pointerEvents: 'none' }}><Flower size={46} /></div>
        <div style={{ position: 'absolute', left: -14, bottom: -10, zIndex: 7, pointerEvents: 'none' }}><Leaf size={40} /></div>
      </motion.div>
      <motion.button className="btn soft tap-hint" onClick={open} animate={{ opacity: phase === 'idle' ? 1 : 0, scale: [1, 1.04, 1] }}
        transition={{ scale: { repeat: Infinity, duration: 2 } }} disabled={phase !== 'idle'}>
        اضغطي لفتح رسالتكِ 💌
      </motion.button>
    </main>
  );
}
