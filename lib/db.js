import { Pool, types } from 'pg';

// numeric (NUMERIC) & bigint (COUNT) dikembalikan sebagai angka JS, bukan string
types.setTypeParser(1700, (v) => parseFloat(v));
types.setTypeParser(20, (v) => parseInt(v, 10));

/**
 * Koneksi PostgreSQL (Supabase). Pool disimpan di globalThis agar tidak dibuat ulang
 * saat hot-reload (dev) maupun saat fungsi serverless Vercel "hangat".
 * Gunakan connection string "Transaction pooler" Supabase (port 6543) di Vercel.
 */
function createPool() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL belum diisi. Lihat .env.example');
  const useSsl = process.env.DATABASE_SSL !== 'false' && !/localhost|127\.0\.0\.1/.test(url);
  return new Pool({
    connectionString: url,
    ssl: useSsl ? { rejectUnauthorized: false } : false,
    max: Number(process.env.DB_POOL_MAX || 5),
    idleTimeoutMillis: 20000,
    connectionTimeoutMillis: 10000,
  });
}

export function getPool() {
  if (!globalThis.__rewaliPool) globalThis.__rewaliPool = createPool();
  return globalThis.__rewaliPool;
}

export async function query(text, params = []) {
  const res = await getPool().query(text, params);
  return res.rows;
}

export async function queryOne(text, params = []) {
  const rows = await query(text, params);
  return rows[0] || null;
}

/** Jalankan beberapa query dalam satu transaksi. fn menerima helper (q, qOne). */
export async function tx(fn) {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const q = async (text, params = []) => (await client.query(text, params)).rows;
    const qOne = async (text, params = []) => (await q(text, params))[0] || null;
    const out = await fn({ q, qOne });
    await client.query('COMMIT');
    return out;
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}
