// مخزن ملف JSON محلي — للتشغيل والتجربة على الجهاز فقط (بدون DATABASE_URL).
import { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync } from 'node:fs';
import { dirname } from 'node:path';
import { createMemoryStore } from './store-memory.js';

export function createFileStore(path) {
  let initial = {};
  if (existsSync(path)) initial = JSON.parse(readFileSync(path, 'utf8'));
  mkdirSync(dirname(path), { recursive: true });
  const store = createMemoryStore(initial, (data) => {
    writeFileSync(path + '.tmp', JSON.stringify(data, null, 2));
    renameSync(path + '.tmp', path);
  });
  store.kind = 'file';
  return store;
}
