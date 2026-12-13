// تحميل البيانات التجريبية الوهمية إلى قاعدة البيانات الحالية: npm run seed
import { loadEnv } from '../core/env.js';
import { getStore } from '../core/store.js';
import { SAMPLE_STUDENTS } from '../core/sample-data.js';
import { mergeSettings } from '../core/defaults.js';
loadEnv();
const store = await getStore();
await store.upsertMany(SAMPLE_STUDENTS);
const s = mergeSettings(await store.getSettings());
await store.saveSettings({ ...s, published: true });
console.log(`تم تحميل ${SAMPLE_STUDENTS.length} طالبة تجريبية (${store.kind}).`);
process.exit(0);
