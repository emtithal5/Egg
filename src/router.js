import { useEffect, useState } from 'react';
// توجيه بسيط: يدعم المسارات العادية، ويستخدم # في نسخة المعاينة.
const useHash = () => __DEMO__ || location.hash.startsWith('#/');
export function currentPath() {
  return useHash() ? (location.hash.slice(1) || '/') : location.pathname;
}
export function navigate(path) {
  if (useHash()) location.hash = path;
  else { history.pushState({}, '', path); window.dispatchEvent(new Event('popstate')); }
}
export function hrefFor(path) { return __DEMO__ ? '#' + path : path; }
export function usePath() {
  const [p, setP] = useState(currentPath());
  useEffect(() => {
    const on = () => setP(currentPath());
    window.addEventListener('popstate', on); window.addEventListener('hashchange', on);
    return () => { window.removeEventListener('popstate', on); window.removeEventListener('hashchange', on); };
  }, []);
  return p;
}
