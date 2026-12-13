// المصادقة باستخدام Web Crypto (تعمل في Node وفي المتصفح).
const enc = new TextEncoder();
const subtle = () => globalThis.crypto.subtle;

export function b64url(bytes) {
  let s = '';
  const arr = new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) s += String.fromCharCode(arr[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64url(str) {
  const s = atob(str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

export function randomToken(bytes = 18) {
  const a = new Uint8Array(bytes);
  globalThis.crypto.getRandomValues(a);
  return b64url(a);
}

async function hmacKey(secret) {
  return subtle().importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
export async function hmac(secret, data) {
  return b64url(await subtle().sign('HMAC', await hmacKey(secret), enc.encode(data)));
}

/** تجزئة كلمة المرور بخوارزمية PBKDF2 — الصيغة: pbkdf2$iterations$salt$hash */
export async function hashPassword(password, iterations = 210000) {
  const salt = new Uint8Array(16);
  globalThis.crypto.getRandomValues(salt);
  const key = await subtle().importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await subtle().deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
  return `pbkdf2$${iterations}$${b64url(salt)}$${b64url(bits)}`;
}

export async function verifyPassword(password, stored) {
  if (!stored || !stored.startsWith('pbkdf2$')) return false;
  const [, it, saltS, hashS] = stored.split('$');
  const key = await subtle().importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await subtle().deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromB64url(saltS), iterations: Number(it) }, key, 256);
  return safeEqual(b64url(bits), hashS);
}

export function safeEqual(a, b) {
  a = String(a); b = String(b);
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

/** جلسة موقّعة: username.expiry.signature */
export async function createSession(secret, username, ttlMs = 1000 * 60 * 60 * 8) {
  const exp = Date.now() + ttlMs;
  const payload = `${b64url(enc.encode(username))}.${exp}`;
  return `${payload}.${await hmac(secret, payload)}`;
}

export async function verifySession(secret, token) {
  if (!token) return null;
  const parts = String(token).split('.');
  if (parts.length !== 3) return null;
  const [u, exp, sig] = parts;
  if (!safeEqual(await hmac(secret, `${u}.${exp}`), sig)) return null;
  if (Number(exp) < Date.now()) return null;
  return new TextDecoder().decode(fromB64url(u));
}
