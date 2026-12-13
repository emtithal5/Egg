// رسومات SVG مصممة يدويًا بأسلوب ثلاثي الأبعاد ناعم (Soft 3D).
import React, { useId } from 'react';

const uid = () => useId().replace(/[^a-zA-Z0-9]/g, '');

export function Star({ size = 22, color = '#D8B978', style, className }) {
  const id = uid();
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={style} className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`s${id}`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fff8e6" />
          <stop offset=".55" stopColor={color} />
          <stop offset="1" stopColor="#a8833a" />
        </radialGradient>
      </defs>
      <path d="M12 1.8l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 16.9l-6 3.3 1.3-6.7-5-4.7 6.8-.8z" fill={`url(#s${id})`} />
    </svg>
  );
}

export function Sparkle({ size = 16, color = '#D8B978', style, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" style={style} className={className} aria-hidden="true">
      <path d="M10 0c.8 5.2 4.8 9.2 10 10-5.2.8-9.2 4.8-10 10-.8-5.2-4.8-9.2-10-10C5.2 9.2 9.2 5.2 10 0z" fill={color} />
    </svg>
  );
}

export function WaxSeal({ size = 76, glow = false, x, y }) {
  const id = uid();
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 80 80" aria-hidden="true" style={{ filter: glow ? 'drop-shadow(0 0 14px rgba(216,185,120,.95))' : 'drop-shadow(0 6px 8px rgba(85,70,99,.35))', transition: 'filter .4s' }}>
      <defs>
        <radialGradient id={`w${id}`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#fff3cf" />
          <stop offset=".35" stopColor="#e6c98a" />
          <stop offset=".75" stopColor="#c59b4c" />
          <stop offset="1" stopColor="#8f6a28" />
        </radialGradient>
        <radialGradient id={`wi${id}`} cx="50%" cy="45%" r="60%">
          <stop offset="0" stopColor="#d8b978" />
          <stop offset="1" stopColor="#b48a3e" />
        </radialGradient>
      </defs>
      <path d="M40 3c5 0 7 4 11 5s9-1 12 3 1 8 3 12 7 6 7 11-4 7-5 11 1 9-3 12-8 1-12 3-6 7-11 7-7-4-11-5-9 1-12-3-1-8-3-12-7-6-7-11 4-7 5-11-1-9 3-12 8-1 12-3S35 3 40 3z" fill={`url(#w${id})`} />
      <circle cx="40" cy="40" r="23" fill={`url(#wi${id})`} stroke="#f7e3b1" strokeOpacity=".6" strokeWidth="1.5" />
      {/* زهرة صغيرة وورقتان */}
      <g fill="#8f6a28" opacity=".85">
        <path d="M40 30c3 0 4 3 4 5s-2 3-4 3-4-1-4-3 1-5 4-5z" />
        <path d="M40 50c-3 0-4-3-4-5s2-3 4-3 4 1 4 3-1 5-4 5z" />
        <path d="M30 40c0-3 3-4 5-4s3 2 3 4-1 4-3 4-5-1-5-4z" />
        <path d="M50 40c0 3-3 4-5 4s-3-2-3-4 1-4 3-4 5 1 5 4z" />
      </g>
      <circle cx="40" cy="40" r="3.2" fill="#fff1c8" />
      <ellipse cx="30" cy="24" rx="9" ry="4" fill="#fff" opacity=".35" transform="rotate(-25 30 24)" />
    </svg>
  );
}

export function Flower({ size = 60, petal = '#F4D6DF', center = '#D8B978', style, className }) {
  const id = uid();
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" style={style} className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`f${id}`} cx="50%" cy="80%" r="90%">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".6" stopColor={petal} />
          <stop offset="1" stopColor="#c995a8" />
        </radialGradient>
        <radialGradient id={`fc${id}`} cx="35%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fff2cc" />
          <stop offset="1" stopColor={center} />
        </radialGradient>
      </defs>
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="30" cy="16" rx="9" ry="13" fill={`url(#f${id})`} transform={`rotate(${r} 30 30)`} />
      ))}
      <circle cx="30" cy="30" r="7" fill={`url(#fc${id})`} />
    </svg>
  );
}

export function Leaf({ size = 50, color = '#DCEBDD', style, className, flip }) {
  const id = uid();
  return (
    <svg width={size} height={size} viewBox="0 0 50 50" style={{ transform: flip ? 'scaleX(-1)' : undefined, ...style }} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`l${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4fbf4" />
          <stop offset=".5" stopColor={color} />
          <stop offset="1" stopColor="#8fbf96" />
        </linearGradient>
      </defs>
      <path d="M6 44C6 20 20 6 44 6c0 24-14 38-38 38z" fill={`url(#l${id})`} />
      <path d="M8 42L40 10M18 32l-2-9M26 24l-1-9M18 32l9 1M26 24l9 1" stroke="#8fbf96" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity=".8" />
    </svg>
  );
}

export function DNA({ width = 70, height = 180, style, className }) {
  const id = uid();
  const rungs = [];
  for (let i = 0; i < 12; i++) {
    const y = 10 + i * 14;
    const t = (i / 12) * Math.PI * 2;
    const x1 = 35 + Math.sin(t) * 24;
    const x2 = 35 - Math.sin(t) * 24;
    rungs.push(
      <g key={i}>
        <line x1={x1} y1={y} x2={x2} y2={y} stroke="#cdbde9" strokeWidth="3" strokeLinecap="round" opacity=".85" />
        <circle cx={x1} cy={y} r="5" fill={`url(#d1${id})`} />
        <circle cx={x2} cy={y} r="5" fill={`url(#d2${id})`} />
      </g>,
    );
  }
  return (
    <svg width={width} height={height} viewBox="0 0 70 180" style={style} className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`d1${id}`} cx="35%" cy="35%"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#e7a9bd" /></radialGradient>
        <radialGradient id={`d2${id}`} cx="35%" cy="35%"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#a993d6" /></radialGradient>
      </defs>
      {rungs}
    </svg>
  );
}

export function Microscope({ size = 120, style, className }) {
  const id = uid();
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" style={style} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`m1${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6d5a80" /><stop offset=".45" stopColor="#9a86b0" /><stop offset="1" stopColor="#554663" />
        </linearGradient>
        <linearGradient id={`m2${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6eefb" /><stop offset="1" stopColor="#d7cbec" />
        </linearGradient>
        <linearGradient id={`m3${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1dfae" /><stop offset="1" stopColor="#c8a35a" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="108" rx="40" ry="6" fill="#554663" opacity=".12" />
      <rect x="26" y="96" width="68" height="12" rx="6" fill={`url(#m2${id})`} stroke="#c9bade" />
      <path d="M70 96c14-6 20-22 14-38" stroke={`url(#m1${id})`} strokeWidth="9" fill="none" strokeLinecap="round" />
      <rect x="34" y="70" width="44" height="7" rx="3.5" fill={`url(#m3${id})`} />
      <g transform="rotate(-28 52 40)">
        <rect x="44" y="10" width="16" height="52" rx="7" fill={`url(#m1${id})`} />
        <rect x="41" y="4" width="22" height="10" rx="4" fill={`url(#m3${id})`} />
        <rect x="47" y="60" width="10" height="12" rx="3" fill="#7d6a92" />
        <rect x="48" y="16" width="4" height="40" rx="2" fill="#fff" opacity=".35" />
      </g>
      <circle cx="84" cy="60" r="7" fill={`url(#m3${id})`} />
      <circle cx="82" cy="58" r="2" fill="#fff" opacity=".7" />
    </svg>
  );
}

export function Books({ size = 110, style, className }) {
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 110 82" style={style} className={className} aria-hidden="true">
      <ellipse cx="55" cy="76" rx="48" ry="5" fill="#554663" opacity=".12" />
      <rect x="10" y="52" width="88" height="20" rx="5" fill="#E5DDF5" stroke="#cbbde6" />
      <rect x="14" y="56" width="80" height="4" rx="2" fill="#fff" opacity=".7" />
      <rect x="18" y="32" width="78" height="20" rx="5" fill="#F4D6DF" stroke="#e2b5c4" />
      <rect x="22" y="36" width="70" height="4" rx="2" fill="#fff" opacity=".7" />
      <rect x="84" y="32" width="6" height="20" fill="#D8B978" />
      <rect x="14" y="14" width="74" height="18" rx="5" fill="#DCEBDD" stroke="#b7d3ba" />
      <rect x="18" y="18" width="66" height="4" rx="2" fill="#fff" opacity=".7" />
      <g transform="rotate(-18 86 12)">
        <rect x="60" y="6" width="44" height="7" rx="3.5" fill="#554663" />
        <path d="M104 6l8 3.5-8 3.5z" fill="#D8B978" />
        <rect x="56" y="6" width="6" height="7" rx="2" fill="#F4D6DF" />
      </g>
    </svg>
  );
}

export function PlantCell({ size = 90, style, className }) {
  const id = uid();
  return (
    <svg width={size} height={size} viewBox="0 0 90 90" style={style} className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`c1${id}`} cx="40%" cy="35%" r="75%"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#cfe5d1" /></radialGradient>
        <radialGradient id={`c2${id}`} cx="35%" cy="35%"><stop offset="0" stopColor="#f3e9ff" /><stop offset="1" stopColor="#a993d6" /></radialGradient>
      </defs>
      <rect x="8" y="12" width="74" height="66" rx="20" fill={`url(#c1${id})`} stroke="#9cc6a2" strokeWidth="3" />
      <rect x="14" y="18" width="62" height="54" rx="15" fill="none" stroke="#bcdcc0" strokeWidth="1.5" />
      <ellipse cx="54" cy="46" rx="16" ry="18" fill="#E5DDF5" opacity=".8" />
      <circle cx="30" cy="34" r="9" fill={`url(#c2${id})`} />
      {[[24, 58], [36, 62], [66, 28], [62, 66]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="6" ry="3.5" fill="#8fc596" transform={`rotate(${i * 40} ${x} ${y})`} />
      ))}
    </svg>
  );
}

export function Chromosome({ size = 56, style, className }) {
  const id = uid();
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" style={style} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`k${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe3ec" /><stop offset="1" stopColor="#d793aa" /></linearGradient>
      </defs>
      <g transform="rotate(20 28 28)">
        <path d="M18 6c4 0 6 4 8 12 1 5 1 7 2 10 1-3 1-5 2-10 2-8 4-12 8-12 3 0 4 3 3 7-2 8-6 12-9 15 3 3 7 7 9 15 1 4 0 7-3 7-4 0-6-4-8-12-1-5-1-7-2-10-1 3-1 5-2 10-2 8-4 12-8 12-3 0-4-3-3-7 2-8 6-12 9-15-3-3-7-7-9-15-1-4 0-7 3-7z" fill={`url(#k${id})`} />
        <circle cx="28" cy="28" r="3" fill="#D8B978" />
      </g>
    </svg>
  );
}

export function Crown({ size = 120 }) {
  const id = uid();
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id={`cr${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff1c4" /><stop offset=".45" stopColor="#e2c27e" /><stop offset="1" stopColor="#a67b2e" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="104" rx="38" ry="6" fill="#554663" opacity=".14" />
      <path d="M18 44l20 18 22-34 22 34 20-18-8 50H26z" fill={`url(#cr${id})`} stroke="#b88d3d" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="24" y="86" width="72" height="12" rx="5" fill={`url(#cr${id})`} stroke="#b88d3d" strokeWidth="1.5" />
      <circle cx="60" cy="26" r="6" fill="#F4D6DF" stroke="#fff" strokeWidth="2" />
      <circle cx="17" cy="42" r="5" fill="#E5DDF5" stroke="#fff" strokeWidth="2" />
      <circle cx="103" cy="42" r="5" fill="#DCEBDD" stroke="#fff" strokeWidth="2" />
      <circle cx="60" cy="72" r="7" fill="#F4D6DF" stroke="#fff" strokeWidth="2" />
      <circle cx="40" cy="76" r="4.5" fill="#E5DDF5" stroke="#fff" strokeWidth="2" />
      <circle cx="80" cy="76" r="4.5" fill="#DCEBDD" stroke="#fff" strokeWidth="2" />
      <path d="M30 56l8 6" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".6" />
    </svg>
  );
}

export function Medal({ size = 120 }) {
  const id = uid();
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <radialGradient id={`md${id}`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#fff4d0" /><stop offset=".5" stopColor="#e0bf78" /><stop offset="1" stopColor="#a17631" />
        </radialGradient>
      </defs>
      <path d="M38 8h18l10 34H48z" fill="#E5DDF5" stroke="#c7b6e4" />
      <path d="M82 8H64L54 42h18z" fill="#F4D6DF" stroke="#e1b2c2" />
      <circle cx="60" cy="74" r="34" fill={`url(#md${id})`} stroke="#b58a3c" strokeWidth="2" />
      <circle cx="60" cy="74" r="25" fill="none" stroke="#fff4d0" strokeOpacity=".7" strokeWidth="2" />
      <path d="M60 58l5 10 11 1.5-8 7.5 2 11-10-5.5-10 5.5 2-11-8-7.5 11-1.5z" fill="#fff6dc" />
      <ellipse cx="46" cy="58" rx="10" ry="5" fill="#fff" opacity=".35" transform="rotate(-30 46 58)" />
    </svg>
  );
}

export function Bouquet({ size = 120 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <ellipse cx="60" cy="112" rx="28" ry="4" fill="#554663" opacity=".12" />
      <path d="M60 70L44 110h32z" fill="#E5DDF5" stroke="#c9b9e6" />
      <path d="M50 92h20" stroke="#D8B978" strokeWidth="4" strokeLinecap="round" />
      <path d="M60 70l-14-24M60 70l14-26M60 70V38" stroke="#8fbf96" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(22 18)"><Petals c="#F4D6DF" /></g>
      <g transform="translate(62 16)"><Petals c="#E5DDF5" /></g>
      <g transform="translate(42 2)"><Petals c="#fbe3c0" /></g>
      <ellipse cx="38" cy="66" rx="10" ry="5" fill="#DCEBDD" transform="rotate(-30 38 66)" />
      <ellipse cx="82" cy="66" rx="10" ry="5" fill="#DCEBDD" transform="rotate(30 82 66)" />
    </svg>
  );
}
function Petals({ c }) {
  return (
    <g>
      {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx="18" cy="9" rx="7" ry="10" fill={c} stroke="#fff" strokeWidth="1" transform={`rotate(${r} 18 18)`} />)}
      <circle cx="18" cy="18" r="5" fill="#D8B978" />
    </g>
  );
}

export function Bloom({ size = 120, open = 1 }) {
  // زهرة تتفتح تدريجيًا: open من 0 إلى 1
  const petals = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <path d="M60 64v46" stroke="#8fbf96" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="48" cy="94" rx="12" ry="5" fill="#DCEBDD" transform="rotate(-30 48 94)" />
      <ellipse cx="72" cy="88" rx="12" ry="5" fill="#DCEBDD" transform="rotate(30 72 88)" />
      <g transform="translate(60 52)">
        {petals.map((r, i) => (
          <ellipse key={r} cx="0" cy={-14 * open - 4} rx={7 + 3 * open} ry={10 + 8 * open}
            fill={i % 2 ? '#F4D6DF' : '#E5DDF5'} stroke="#fff" strokeWidth="1.2"
            transform={`rotate(${r * open})`} style={{ transition: 'all 1.6s cubic-bezier(.2,.8,.2,1)' }} />
        ))}
        <circle r={7 + 2 * open} fill="#D8B978" style={{ transition: 'all 1.6s' }} />
        <circle r="3" cx="-2" cy="-2" fill="#fff4d0" />
      </g>
    </svg>
  );
}

/* ───── أيقونات أدوات التقويم ───── */
export function IconQuiz() {
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
      <rect x="8" y="5" width="25" height="33" rx="5" fill="#fff" stroke="#d9c6ee" strokeWidth="1.5" />
      <path d="M13 14h15M13 20h15M13 26h9" stroke="#b9a6e2" strokeWidth="2.2" strokeLinecap="round" />
      <g transform="rotate(35 32 28)"><rect x="29" y="12" width="7" height="24" rx="3" fill="#554663" /><path d="M29 36l3.5 6 3.5-6z" fill="#D8B978" /><rect x="29" y="12" width="7" height="5" rx="2" fill="#F4D6DF" /></g>
    </svg>
  );
}
export function IconNotebook() {
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
      <rect x="9" y="5" width="27" height="34" rx="5" fill="#fff" stroke="#e2b5c4" strokeWidth="1.5" />
      <rect x="9" y="5" width="7" height="34" rx="3" fill="#F4D6DF" />
      {[11, 17, 23, 29].map((y) => <circle key={y} cx="12.5" cy={y} r="1.4" fill="#fff" />)}
      <path d="M20 22l4 4 8-10" stroke="#7fb588" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
export function IconLab() {
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
      <rect x="6" y="18" width="7" height="20" rx="3.5" fill="#fff" stroke="#b7d3ba" strokeWidth="1.5" />
      <rect x="6.8" y="27" width="5.4" height="10.2" rx="2.7" fill="#9fd1a7" />
      <rect x="15" y="14" width="7" height="24" rx="3.5" fill="#fff" stroke="#e2b5c4" strokeWidth="1.5" />
      <rect x="15.8" y="25" width="5.4" height="12.2" rx="2.7" fill="#eeb3c6" />
      <g transform="translate(18 4) scale(.24)"><Microscope size={110} /></g>
    </svg>
  );
}
export function IconMic() {
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
      <path d="M22 4h16a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-8l-5 4v-4h-3a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill="#fff" stroke="#e8d3a6" strokeWidth="1.4" transform="translate(-4 0)" />
      <circle cx="24" cy="12" r="1.6" fill="#D8B978" /><circle cx="29" cy="12" r="1.6" fill="#D8B978" /><circle cx="34" cy="12" r="1.6" fill="#D8B978" />
      <rect x="9" y="16" width="10" height="16" rx="5" fill="#554663" />
      <rect x="11" y="18" width="2.5" height="9" rx="1.2" fill="#fff" opacity=".4" />
      <path d="M6.5 26a7.5 7.5 0 0 0 15 0M14 34v5M10 40h8" stroke="#8f7aa5" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}
export function IconBook() {
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
      <path d="M22 12c-5-4-11-4-17-3v24c6-1 12-1 17 3 5-4 11-4 17-3V9c-6-1-12-1-17 3z" fill="#fff" stroke="#b7d3ba" strokeWidth="1.5" />
      <path d="M22 12v24" stroke="#b7d3ba" strokeWidth="1.5" />
      <path d="M9 16c3-.5 6-.3 9 1M9 21c3-.5 6-.3 9 1M26 17c3-1.2 6-1.4 9-1" stroke="#cfe5d1" strokeWidth="2" strokeLinecap="round" />
      <g transform="rotate(-40 32 28)"><rect x="29" y="20" width="5" height="18" rx="2.5" fill="#D8B978" /><path d="M29 38l2.5 4 2.5-4z" fill="#554663" /></g>
    </svg>
  );
}

export const TOOL_ART = {
  quiz1: { Icon: IconQuiz, bg: 'linear-gradient(150deg, #f3eefc, #E5DDF5)', bar: 'linear-gradient(90deg, #cbbbed, #9c86cf)' },
  quiz2: { Icon: IconNotebook, bg: 'linear-gradient(150deg, #fdf0f4, #F4D6DF)', bar: 'linear-gradient(90deg, #f0c3d2, #cf8ea5)' },
  practical: { Icon: IconLab, bg: 'linear-gradient(150deg, #f0f8f0, #DCEBDD)', bar: 'linear-gradient(90deg, #bfdcc3, #7fb588)' },
  oral: { Icon: IconMic, bg: 'linear-gradient(150deg, #fdf7ea, #f3e5c4)', bar: 'linear-gradient(90deg, #ecd8a6, #c9a253)' },
  homework: { Icon: IconBook, bg: 'linear-gradient(150deg, #f3f6fb, #e3e8f6)', bar: 'linear-gradient(90deg, #cdd6ef, #8f9fd0)' },
};
