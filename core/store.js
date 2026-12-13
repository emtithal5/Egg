// اختيار مخزن البيانات تلقائيًا (Node فقط).
let storePromise = null;

export function getStore() {
  return (storePromise ||= (async () => {
    const url = process.env.DATABASE_URL;
    if (url) {
      const { default: pg } = await import('pg');
      const pool = new pg.Pool({
        connectionString: url,
        ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false },
        max: 3,
      });
      const { createPostgresStore } = await import('./store-postgres.js');
      // استخدام اتصال واحد لكل معاملة
      const query = (sql, params) => pool.query(sql, params);
      const store = createPostgresStore(query);
      store.upsertMany = wrapTx(pool, store.upsertMany);
      return store;
    }
    if (process.env.VERCEL) throw new Error('DATABASE_URL غير مضبوط في إعدادات Vercel');
    const { createFileStore } = await import('./store-file.js');
    return createFileStore(process.env.LOCAL_DB_PATH || './data/local-db.json');
  })());
}

// تنفيذ الاستيراد داخل معاملة على اتصال واحد
function wrapTx(pool, _orig) {
  return async (list, opts) => {
    const client = await pool.connect();
    try {
      const { createPostgresStore } = await import('./store-postgres.js');
      const s = createPostgresStore((sql, p) => client.query(sql, p));
      return await s.upsertMany(list, opts);
    } finally { client.release(); }
  };
}
