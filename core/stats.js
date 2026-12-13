import { computeResult, round2 } from './grades.js';

const avg = (a) => (a.length ? round2(a.reduce((x, y) => x + y, 0) / a.length) : null);

export const BUCKETS = [
  { label: 'أقل من ٢٠', min: 0, max: 20 },
  { label: '٢٠ – أقل من ٢٨', min: 20, max: 28 },
  { label: '٢٨ – أقل من ٣٢', min: 28, max: 32 },
  { label: '٣٢ – أقل من ٣٦', min: 32, max: 36 },
  { label: '٣٦ – أقل من ٤٠', min: 36, max: 40 },
  { label: '٤٠ (كاملة)', min: 40, max: 40.0001 },
];

export function computeStats(students, settings) {
  const res = students.map((s) => ({ s, r: computeResult(s, settings.tools) }));
  const complete = res.filter((x) => x.r.complete);
  const totals = complete.map((x) => x.r.total);
  const sections = [...new Set(students.map((s) => s.section || 'غير محددة'))].sort();
  const toolStats = settings.tools.map((t) => {
    const vals = students.map((s) => s[t.key]).filter((v) => v !== null && v !== undefined).map(Number);
    const a = avg(vals);
    return {
      key: t.key, label: t.label, max: Number(t.max), average: a,
      percent: a === null ? null : round2((a / t.max) * 100),
      fullCount: vals.filter((v) => v >= t.max).length,
      recorded: vals.length,
    };
  });
  const needsSupport = toolStats.filter((t) => t.percent !== null && t.percent < 85).sort((a, b) => a.percent - b.percent);
  return {
    count: students.length,
    completeCount: complete.length,
    incompleteCount: students.length - complete.length,
    hiddenCount: students.filter((s) => s.hidden).length,
    average: avg(totals),
    highest: totals.length ? Math.max(...totals) : null,
    lowest: totals.length ? Math.min(...totals) : null,
    fullMarks: totals.filter((t) => t >= 40).length,
    bySection: sections.map((sec) => {
      const inSec = res.filter((x) => (x.s.section || 'غير محددة') === sec);
      const t = inSec.filter((x) => x.r.complete).map((x) => x.r.total);
      return { section: sec, count: inSec.length, average: avg(t), highest: t.length ? Math.max(...t) : null, lowest: t.length ? Math.min(...t) : null, fullMarks: t.filter((v) => v >= 40).length };
    }),
    distribution: BUCKETS.map((b) => ({ label: b.label, count: totals.filter((t) => t >= b.min && t < b.max).length })),
    tools: toolStats,
    needsSupport,
  };
}
