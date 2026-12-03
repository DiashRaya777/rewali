/**
 * Jalankan schema + seed ke database yang ditunjuk DATABASE_URL.
 *   npm run db:setup      -> membuat tabel (jika belum ada) + data demo
 *   npm run db:reset      -> hapus semua tabel lalu buat ulang (schema.sql sudah DROP IF EXISTS)
 * Alternatif tanpa CLI: paste supabase/schema.sql lalu supabase/seed.sql ke Supabase SQL Editor.
 */
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

try { require('fs').readFileSync('.env.local', 'utf8').split('\n').forEach((l) => { const m = l.match(/^([A-Z_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, ''); }); } catch {}

(async () => {
  const url = process.env.DATABASE_URL;
  if (!url) { console.error('DATABASE_URL belum diisi (.env.local).'); process.exit(1); }
  const ssl = process.env.DATABASE_SSL !== 'false' && !/localhost|127\.0\.0\.1/.test(url) ? { rejectUnauthorized: false } : false;
  const c = new Client({ connectionString: url, ssl });
  await c.connect();
  for (const f of ['schema.sql', 'seed.sql']) {
    process.stdout.write(`Menjalankan ${f} ... `);
    await c.query(fs.readFileSync(path.join(__dirname, '..', 'supabase', f), 'utf8'));
    console.log('selesai');
  }
  const r = await c.query('select (select count(*) from users) u, (select count(*) from items) i');
  console.log(`Database siap: ${r.rows[0].u} pengguna, ${r.rows[0].i} barang.`);
  await c.end();
})().catch((e) => { console.error('GAGAL:', e.message); process.exit(1); });
