import React, { forwardRef } from 'react';
import { ar, pct } from '../format.js';
import { Flower, Leaf, Star, DNA, Microscope, WaxSeal, Sparkle } from '../ui/Art.jsx';

// بطاقة الإنجاز الرسمية (لا تتضمن نتائج المحاكاة)
const W = 1080, H = 1350;

const AchievementCard = forwardRef(function AchievementCard({ result, settings }, ref) {
  const box = { background: 'rgba(255,255,255,.78)', borderRadius: 30, border: '1px solid rgba(216,185,120,.35)' };
  return (
    <div ref={ref} dir="rtl" style={{
      width: W, height: H, position: 'relative', overflow: 'hidden', fontFamily: 'Tajawal, sans-serif', color: '#554663',
      background: 'radial-gradient(60% 40% at 90% 5%, #F4D6DF, transparent 70%), radial-gradient(50% 40% at 5% 40%, #E5DDF5, transparent 70%), radial-gradient(60% 40% at 70% 100%, #DCEBDD, transparent 70%), #FFFDF9',
      padding: '56px 64px', boxSizing: 'border-box',
    }}>
      <div style={{ position: 'absolute', inset: 22, border: '2px solid rgba(216,185,120,.55)', borderRadius: 40 }} />
      <div style={{ position: 'absolute', top: 30, right: 30 }}><Flower size={110} /></div>
      <div style={{ position: 'absolute', top: 110, right: 110 }}><Leaf size={60} /></div>
      <div style={{ position: 'absolute', bottom: 40, left: 36 }}><Flower size={90} petal="#E5DDF5" /></div>
      <div style={{ position: 'absolute', top: 300, right: 44, opacity: .5 }}><DNA width={50} height={140} /></div>
      <div style={{ position: 'absolute', top: 60, left: 60 }}><Microscope size={110} /></div>
      <Star size={30} style={{ position: 'absolute', top: 240, left: 90 }} />
      <Sparkle size={22} style={{ position: 'absolute', top: 200, right: 200 }} />

      <div style={{ textAlign: 'center', position: 'relative' }}>
        <div style={{ fontSize: 26, opacity: .8 }}>{settings.schoolName}</div>
        <div style={{ fontFamily: "'Aref Ruqaa', serif", fontWeight: 700, fontSize: 104, lineHeight: 1.2, marginTop: 6 }}>{settings.siteTitle}</div>
        <div style={{ fontSize: 30, fontWeight: 700 }}>{settings.siteSubtitle}</div>
        <div style={{ display: 'inline-block', marginTop: 14, padding: '6px 26px', borderRadius: 99, background: 'rgba(255,255,255,.75)', fontSize: 24, fontWeight: 700 }}>
          {settings.subject} • {settings.grade}{result.section ? ` • الشعبة ${result.section}` : ''}
        </div>
      </div>

      <div style={{ ...box, marginTop: 34, padding: '26px 34px', display: 'flex', alignItems: 'center', gap: 30 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 24, opacity: .75 }}>بطاقة إنجاز المبدعة</div>
          <div style={{ fontFamily: "'Aref Ruqaa', serif", fontSize: 60, lineHeight: 1.3 }}>{result.firstName}</div>
          <div style={{ fontSize: 24 }}>{result.fullName}</div>
        </div>
        <div style={{ textAlign: 'center', width: 250, padding: '18px 0', borderRadius: 26, background: 'linear-gradient(160deg,#DCEBDD,#E5DDF5)' }}>
          <div style={{ fontSize: 22, fontWeight: 700 }}>أعمال الفصل</div>
          <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.1 }}>{ar(result.complete ? result.total : result.recordedTotal)}<span style={{ fontSize: 30, opacity: .7 }}> / {ar(40)}</span></div>
          {result.complete && <div style={{ fontSize: 24, fontWeight: 800, color: '#9a7428' }}>{pct(result.percent)}</div>}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr', gap: 14, marginTop: 22 }}>
        {result.items.map((it) => (
          <div key={it.key} style={{ ...box, padding: '16px 8px', textAlign: 'center', position: 'relative' }}>
            {it.full && <div style={{ position: 'absolute', top: 8, left: 8 }}><Star size={24} /></div>}
            <div style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.4, minHeight: 56 }}>{it.label}</div>
            <div style={{ fontSize: it.score === null ? 20 : 38, fontWeight: 800, marginTop: 6 }}>
              {it.score === null ? 'لم تُرصد بعد' : <>{ar(it.score)}<span style={{ fontSize: 22, opacity: .65 }}> / {ar(it.max)}</span></>}
            </div>
          </div>
        ))}
      </div>

      {result.complete && (
        <div style={{ ...box, marginTop: 22, padding: '18px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 28, fontWeight: 700 }}>
          <span>أعلى مجموع يمكنكِ تحقيقه</span>
          <span style={{ fontSize: 44, fontWeight: 800 }}>{ar(result.maxPossible)} <span style={{ fontSize: 26, opacity: .7 }}>من {ar(100)}</span></span>
        </div>
      )}

      <div style={{ ...box, marginTop: 22, padding: '24px 34px', background: 'rgba(255,255,255,.85)' }}>
        <div style={{ fontSize: 26, fontWeight: 800, marginBottom: 6 }}>رسالة من معلمتكِ 💌</div>
        <div style={{ fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: 25, lineHeight: 1.85, whiteSpace: 'pre-line' }}>{result.message}</div>
      </div>

      <div style={{ position: 'absolute', bottom: 64, left: 64, right: 64, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 22, opacity: .75 }}>{settings.signatureLine}</div>
          <div style={{ fontFamily: "'Aref Ruqaa', serif", fontSize: 44, lineHeight: 1.3 }}>معلمتكِ {settings.teacherName} 🤍</div>
        </div>
        <WaxSeal size={110} />
      </div>
    </div>
  );
});

export default AchievementCard;

export async function downloadCard(node, kind, firstName) {
  const { toPng } = await import('html-to-image');
  await document.fonts?.ready;
  const opts = { pixelRatio: 2, cacheBust: true, width: W, height: H, style: { position: 'static' } };
  // Safari يحتاج أحيانًا إلى تمريرة أولى لتحميل الخطوط والصور
  await toPng(node, opts).catch(() => null);
  const dataUrl = await toPng(node, opts);
  const name = 'hasad-jehdi-achievement';
  if (kind === 'png') {
    triggerDownload(dataUrl, `${name}.png`);
  } else {
    const { jsPDF } = await import('jspdf');
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [W, H], compress: true });
    pdf.addImage(dataUrl, 'PNG', 0, 0, W, H);
    const blob = pdf.output('blob');
    triggerDownload(URL.createObjectURL(blob), `${name}.pdf`, true);
  }
}

function triggerDownload(href, filename, revoke) {
  const a = document.createElement('a');
  a.href = href; a.download = filename; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 1000);
  if (revoke) setTimeout(() => URL.revokeObjectURL(href), 4000);
}
