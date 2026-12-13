import { useEffect, useRef } from 'react';
// مسح النتيجة تلقائيًا بعد فترة من عدم النشاط (الافتراضي دقيقتان)
export function useInactivity(active, seconds, onTimeout) {
  const cb = useRef(onTimeout);
  cb.current = onTimeout;
  useEffect(() => {
    if (!active) return;
    let t;
    const reset = () => { clearTimeout(t); t = setTimeout(() => cb.current(), seconds * 1000); };
    const events = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart', 'wheel'];
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    reset();
    return () => { clearTimeout(t); events.forEach((e) => window.removeEventListener(e, reset)); };
  }, [active, seconds]);
}
