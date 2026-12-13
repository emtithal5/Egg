// طبقة الاتصال بواجهة البرمجة. في وضع المعاينة التجريبية يعمل الخادم داخل المتصفح ببيانات وهمية.
let demoHandle = null;
let demoToken = null;

async function demo() {
  if (!demoHandle) {
    const { createDemoHandle } = await import('./demo-server.js');
    demoHandle = await createDemoHandle();
  }
  return demoHandle;
}

export async function api(path, { method = 'GET', body, query } = {}) {
  if (__DEMO__) {
    const h = await demo();
    await new Promise((r) => setTimeout(r, 250));
    const out = await h({ method, path, body: body || {}, query: query || {}, headers: demoToken ? { authorization: 'Bearer ' + demoToken } : {} });
    if (path === 'admin/login' && out.status === 200) demoToken = out.body.token;
    if (path === 'admin/logout') demoToken = null;
    if (out.status >= 400) throw Object.assign(new Error(out.body.error || 'خطأ'), { status: out.status, body: out.body });
    return out.body;
  }
  const qs = query ? '?' + new URLSearchParams(query).toString() : '';
  let res;
  try {
    res = await fetch(`/api/${path}${qs}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'same-origin',
      cache: 'no-store',
    });
  } catch {
    throw Object.assign(new Error('تعذّر الاتصال بالخادم، تحققي من الإنترنت وحاولي مجددًا.'), { status: 0 });
  }
  let data = {};
  try { data = await res.json(); } catch { /* */ }
  if (!res.ok) throw Object.assign(new Error(data.error || 'حدث خطأ، حاولي مجددًا.'), { status: res.status, body: data });
  return data;
}
