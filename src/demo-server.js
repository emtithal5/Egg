// خادم تجريبي داخل المتصفح — يُستخدم فقط في نسخة المعاينة، ببيانات وهمية بالكامل.
import { createRouter } from '../core/router.js';
import { createMemoryStore } from '../core/store-memory.js';
import { SAMPLE_STUDENTS } from '../core/sample-data.js';
import { mergeSettings } from '../core/defaults.js';

export async function createDemoHandle() {
  const store = createMemoryStore({ settings: mergeSettings({ published: true }) });
  await store.upsertMany(SAMPLE_STUDENTS);
  return createRouter({ getStore: async () => store, env: { ADMIN_USERNAME: 'demo', ADMIN_PASSWORD: 'demo1234', SESSION_SECRET: 'demo-secret-not-for-production-use' } });
}
