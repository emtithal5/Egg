import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { findStudent } from '../core/search.js';
import { splitFullName, firstNameKey } from '../core/names.js';
import { computeResult, requiredForTarget, buildStudentPayload, parseScore } from '../core/grades.js';
import { mergeSettings } from '../core/defaults.js';
import { SAMPLE_STUDENTS } from '../core/sample-data.js';
import { createRouter } from '../core/router.js';
import { createMemoryStore } from '../core/store-memory.js';
import { createPostgresStore } from '../core/store-postgres.js';
import { hashPassword, verifyPassword } from '../core/auth.js';

const settings = mergeSettings({ published: true });
const find = (q) => findStudent(SAMPLE_STUDENTS, q);

test('تطبيع الأسماء والهمزات والتشكيل', () => {
  assert.equal(firstNameKey('آلَاء'), firstNameKey('الاء'));
  assert.equal(firstNameKey('عبد الله'), firstNameKey('عبدالله'));
  assert.equal(firstNameKey('  رُؤى '), firstNameKey('روي'));
  assert.equal(find({ first: '  آلاء  ' }).student.id, 'T07');
  assert.equal(find({ first: 'الاء' }).student.id, 'T07');
  assert.equal(find({ first: 'جُود' }).student.id, 'T11');
  assert.equal(find({ first: 'نور الهدى' }).student.id, 'T05');
  assert.equal(find({ first: 'نورالهدي' }).student.id, 'T05');
});

test('تقسيم الاسم الكامل', () => {
  assert.deepEqual(splitFullName('نور الهدى بنت يوسف بن محمد البلوشية'), { first_name: 'نور الهدى', father_name: 'يوسف', grandfather_name: 'محمد', tribe: 'البلوشية' });
  assert.deepEqual(splitFullName('شهد بنت عبد الله بن راشد السيابية'), { first_name: 'شهد', father_name: 'عبد الله', grandfather_name: 'راشد', tribe: 'السيابية' });
});

test('مراحل البحث وتشابه الأسماء', () => {
  assert.equal(find({ first: 'هند' }).status, 'not_found');
  assert.deepEqual(find({ first: 'مريم' }), { status: 'need', step: 'extra' });
  assert.equal(find({ first: 'مريم', extra: 'الريامي' }).student.id, 'T02'); // مذكر/مؤنث
  assert.equal(find({ first: 'مريم', extra: 'خالد سعيد' }).student.id, 'T02');
  assert.equal(find({ first: 'مريم', extra: 'الحارثية' }).step, 'full');
  assert.equal(find({ first: 'مريم', extra: 'سالم الحارثية' }).student.id, 'T04');
  assert.equal(find({ first: 'مريم', extra: 'البوسعيدية' }).status, 'not_found');
  assert.equal(find({ first: 'فاطمة', extra: 'سعيد الشكيلية' }).step, 'full');
  assert.equal(find({ first: 'فاطمة', extra: 'سعيد الشكيلية', full: 'فاطمة بنت سعيد بن حمد الشكيلية' }).student.id, 'T10');
  const s = find({ first: 'سارة', extra: 'الكندية', full: 'سارة محمد علي الكندية' });
  assert.equal(s.step, 'section');
  assert.ok(!JSON.stringify(s).includes('سارة'));
  assert.equal(find({ first: 'سارة', extra: 'الكندية', full: 'سارة محمد علي الكندية', section: '١١/٣' }).student.id, 'T13');
  assert.equal(find({ first: 'مريم الريامية' }).student.id, 'T02');
});

test('حساب الدرجات', () => {
  const r = computeResult(SAMPLE_STUDENTS[1], settings.tools);
  assert.equal(r.total, 37); assert.equal(r.percent, 92.5); assert.equal(r.lost, 3); assert.equal(r.maxPossible, 97);
  assert.equal(computeResult(SAMPLE_STUDENTS[2], settings.tools).total, 35.5);
  const inc = computeResult(SAMPLE_STUDENTS[7], settings.tools);
  assert.equal(inc.complete, false); assert.equal(inc.total, null); assert.equal(inc.maxPossible, null);
  assert.deepEqual(requiredForTarget(37, 80).need, 43);
  assert.deepEqual(requiredForTarget(37, 95).need, 58);
  assert.deepEqual(requiredForTarget(37, 97).need, 60);
  assert.equal(requiredForTarget(37, 98).kind, 'over');
  assert.equal(requiredForTarget(37, 30).kind, 'achieved');
  assert.equal(parseScore('٩٫٥'), 9.5); assert.equal(parseScore(''), null); assert.ok(Number.isNaN(parseScore('abc')));
});

test('رسائل التعزيز والاحتفال', () => {
  const p40 = buildStudentPayload(SAMPLE_STUDENTS[0], settings);
  assert.equal(p40.celebration, 'crown'); assert.match(p40.message, /ليان/); assert.match(p40.message, /أربعون من أربعين/);
  assert.equal(buildStudentPayload(SAMPLE_STUDENTS[1], settings).celebration, 'medal');
  assert.equal(buildStudentPayload(SAMPLE_STUDENTS[8], settings).celebration, 'bouquet'); // 33
  assert.match(buildStudentPayload(SAMPLE_STUDENTS[5], settings).message, /لا تختصر قدراتكِ/); // 18
  assert.match(buildStudentPayload(SAMPLE_STUDENTS[13], settings).message, /المجهر/); // رسالة خاصة
});

test('كلمات المرور', async () => {
  const h = await hashPassword('Secret-123');
  assert.ok(await verifyPassword('Secret-123', h));
  assert.ok(!(await verifyPassword('nope', h)));
});

async function apiSuite(store) {
  const api = createRouter({ getStore: async () => store, env: { ADMIN_USERNAME: 'teacher', ADMIN_PASSWORD: 'Test-pass-1', SESSION_SECRET: 'x'.repeat(32) } });
  const call = (method, path, body = {}, headers = {}, query = {}) => api({ method, path, body, headers: { 'x-forwarded-for': '1.2.3.4', ...headers }, query });
  await store.upsertMany(SAMPLE_STUDENTS);
  // النتائج مغلقة افتراضيًا
  assert.equal((await call('POST', '/api/search', { first: 'ليان' })).body.status, 'closed');
  assert.equal((await call('GET', 'admin/students')).status, 401);
  assert.equal((await call('POST', 'admin/login', { username: 'teacher', password: 'wrong' })).status, 401);
  const login = await call('POST', 'admin/login', { username: 'teacher', password: 'Test-pass-1' });
  assert.equal(login.status, 200);
  const auth = { authorization: 'Bearer ' + login.body.token };
  // مجموع الأدوات يجب أن يساوي ٤٠
  const bad = await call('POST', 'admin/settings', { tools: [{ key: 'quiz1', max: 15 }] }, auth);
  assert.equal(bad.status, 400);
  // نشر شعبة واحدة
  assert.equal((await call('POST', 'admin/settings', { publishedSections: ['١١/١'] }, auth)).status, 200);
  assert.equal((await call('POST', 'search', { first: 'ليان' })).body.status, 'found');
  assert.equal((await call('POST', 'search', { first: 'جود' })).body.status, 'closed'); // شعبة ١١/٢
  await call('POST', 'admin/settings', { published: true }, auth);
  const r = await call('POST', 'search', { first: 'جود' });
  assert.equal(r.body.result.total, 39.5);
  assert.ok(!('link_token' in r.body.result) && !('id' in r.body.result));
  // إخفاء طالبة
  await call('POST', 'admin/students/bulk', { ids: ['T11'], hidden: true }, auth);
  assert.equal((await call('POST', 'search', { first: 'جود' })).body.status, 'closed');
  // الرابط الشخصي
  const byLink = await call('GET', 'result', {}, {}, { t: 'demo-layan-7Kq2xP9mVt4R' });
  assert.equal(byLink.body.result.firstName, 'ليان');
  // استيراد مع تحديث دون تكرار
  const prev = await call('POST', 'admin/import/preview', { records: [
    { full_name: 'ليان بنت أحمد بن سالم الكندية', section: '١١/١', quiz1: '9', quiz2: 10, practical: 10, oral: 5, homework: 5 },
    { full_name: 'هند بنت سالم بن علي البادية', section: '١١/٢', quiz1: 11, quiz2: 10, practical: 10, oral: 5, homework: 5 },
  ] }, auth);
  assert.equal(prev.body.rows[0].action, 'update');
  assert.equal(prev.body.rows[1].action, 'new');
  assert.equal(prev.body.rows[1].errors.length, 1);
  const rows = prev.body.rows; rows[1].quiz1 = 9;
  const commit = await call('POST', 'admin/import/commit', { rows }, auth);
  assert.equal(commit.status, 200, JSON.stringify(commit.body));
  const list = (await call('GET', 'admin/students', {}, auth)).body.students;
  assert.equal(list.length, SAMPLE_STUDENTS.length + 1);
  assert.equal(list.find((s) => s.id === 'T01').total, 39);
  assert.equal(list.find((s) => s.id === 'T01').link_token, 'demo-layan-7Kq2xP9mVt4R');
  // إحصائيات
  const st = (await call('GET', 'admin/stats', {}, auth)).body.stats;
  assert.equal(st.count, SAMPLE_STUDENTS.length + 1);
  // تحديد محاولات البحث
  let last;
  for (let i = 0; i < 35; i++) last = await call('POST', 'search', { first: 'x' }, { 'x-forwarded-for': '9.9.9.9' });
  assert.equal(last.status, 429);
}

test('واجهة البرمجة — مخزن الذاكرة', async () => apiSuite(createMemoryStore()));

test('واجهة البرمجة — PostgreSQL (PGlite)', async () => {
  const db = new PGlite();
  const store = createPostgresStore((sql, p) => db.query(sql, p), { exec: (sql) => db.exec(sql) });
  await apiSuite(store);
  const r = await db.query('SELECT count(*)::int AS c FROM hasad.students');
  assert.equal(r.rows[0].c, SAMPLE_STUDENTS.length + 1);
});
