/**
 * Pengujian black-box ReWali (end-to-end lewat HTTP).
 *   npm run build && npm test
 * - Jika BASE_URL tidak diisi, skrip menjalankan `next start` sendiri di port 3100.
 * - Database harus sudah di-setup (npm run db:setup). Gunakan database LOKAL/uji, bukan produksi,
 *   karena pengujian menambah data (barang, pesanan, dsb).
 * Hasil: tabel di konsol + docs/TEST_RESULTS.md
 */
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

try { fs.readFileSync('.env.local', 'utf8').split('\n').forEach((l) => { const m = l.match(/^([A-Z_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2]; }); } catch {}

const PORT = 3100;
const BASE = process.env.BASE_URL || `http://127.0.0.1:${PORT}`;
const PASS = 'Rewali123!';
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

class Session {
  constructor() { this.cookie = ''; }
  async req(url, { method = 'GET', json, form, redirect = 'manual' } = {}) {
    const headers = {};
    if (this.cookie) headers.cookie = this.cookie;
    let body;
    if (json !== undefined) { headers['content-type'] = 'application/json'; body = JSON.stringify(json); }
    if (form) body = form;
    const res = await fetch(BASE + url, { method, headers, body, redirect });
    const sc = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
    for (const c of sc) { const [kv] = c.split(';'); const [k, v] = kv.split('='); if (/Max-Age=0/i.test(c) || v === '') this.cookie = ''; else this.cookie = `${k}=${v}`; }
    let data = null;
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('json')) data = await res.json(); else if (method === 'GET') data = await res.text();
    return { status: res.status, data, location: res.headers.get('location') };
  }
  post(url, json) { return this.req(url, { method: 'POST', json }); }
  async login(email, password = PASS) { return this.post('/api/auth/login', { identifier: email, password }); }
}

const U = {
  ahmad: 'ahmad.fauzi@student.walisongo.ac.id', zulfa: 'zulfa.nadia@student.walisongo.ac.id', farhan: 'farhan.maulana@student.walisongo.ac.id',
  dina: 'dina.aprilia@student.walisongo.ac.id', dewi: 'dewi.sartika@student.walisongo.ac.id', admin: 'zian.mustoga@walisongo.ac.id', mitra: 'mitra@banksampah-uinw.id', dosen: 'khaerul.wafi@walisongo.ac.id',
};
const results = [];
let seq = 0;
async function T(group, name, expected, fn) {
  const id = 'T' + String(++seq).padStart(2, '0');
  try { const actual = await fn(); const ok = actual === true || (typeof actual === 'string' && actual.startsWith('OK')); results.push({ id, group, name, expected, actual: ok ? (typeof actual === 'string' ? actual.replace(/^OK:? ?/, '') || 'Sesuai' : 'Sesuai') : String(actual), ok }); }
  catch (e) { results.push({ id, group, name, expected, actual: 'ERROR: ' + e.message, ok: false }); }
}
const eq = (a, b) => (a === b ? true : `${a} (diharapkan ${b})`);
const st = (r, code) => (r.status === code ? `OK: HTTP ${code}${r.data?.error ? ' — ' + r.data.error : r.data?.message ? ' — ' + r.data.message : ''}` : `HTTP ${r.status} (diharapkan ${code}) ${JSON.stringify(r.data)?.slice(0, 120)}`);
const itemForm = (o = {}) => { const fd = new FormData(); const d = { jenis_penawaran: 'jual', judul: 'Buku Uji Pengujian Otomatis', id_kategori: '1', kondisi: 'good', deskripsi: 'Buku uji untuk pengujian otomatis, kondisi baik dan lengkap tanpa coretan.', harga: '30000', harga_asli: '60000', boleh_nego: 'true', id_titik_temu: '1', ...o }; Object.entries(d).forEach(([k, v]) => v !== null && fd.append(k, v)); if (o._photo !== false) fd.append('foto', new Blob([PNG], { type: 'image/png' }), 'uji.png'); return fd; };

async function waitReady() { for (let i = 0; i < 60; i++) { try { const r = await fetch(BASE + '/api/health'); if (r.ok) return; } catch {} await new Promise((r) => setTimeout(r, 1000)); } throw new Error('Server tidak siap'); }

(async () => {
  let server;
  if (!process.env.BASE_URL) { server = spawn('npx', ['next', 'start', '-p', String(PORT)], { stdio: 'ignore', env: process.env }); }
  await waitReady();
  const db = new Client({ connectionString: process.env.DATABASE_URL, ssl: false }); await db.connect();
  const stamp = Date.now().toString().slice(-6);

  const anon = new Session(), ahmad = new Session(), zulfa = new Session(), farhan = new Session(), dina = new Session(), admin = new Session(), mitra = new Session(), dosen = new Session();
  const logins = await Promise.all([ahmad.login(U.ahmad), zulfa.login(U.zulfa), farhan.login(U.farhan), dina.login(U.dina), admin.login(U.admin), mitra.login(U.mitra), dosen.login(U.dosen)]);

  /* ---------- AUTENTIKASI ---------- */
  await T('Autentikasi', 'Health check & koneksi database', 'HTTP 200, database terhubung', async () => { const r = await anon.req('/api/health'); return r.status === 200 && r.data.database === 'terhubung' ? `OK: ${r.data.users} pengguna, ${r.data.items} barang` : st(r, 200); });
  await T('Autentikasi', 'Login mahasiswa dengan email & sandi benar', 'HTTP 200, cookie sesi terpasang, redirect /', async () => logins[0].status === 200 && ahmad.cookie.startsWith('rewali_session') && logins[0].data.redirect === '/' ? 'OK: login berhasil, redirect /' : JSON.stringify(logins[0]));
  await T('Autentikasi', 'Login admin dialihkan ke /admin', 'redirect /admin', async () => eq(logins[4].data.redirect, '/admin'));
  await T('Autentikasi', 'Login mitra dialihkan ke /admin/daur-ulang', 'redirect /admin/daur-ulang', async () => eq(logins[5].data.redirect, '/admin/daur-ulang'));
  await T('Autentikasi', 'Login dengan NIM', 'HTTP 200', async () => st(await new Session().login('2108016023'), 200));
  await T('Autentikasi', 'Login dengan kata sandi salah', 'HTTP 401, pesan error', async () => st(await new Session().login(U.ahmad, 'salah-sandi-1'), 401));
  await T('Autentikasi', 'Login akun belum diverifikasi (pending)', 'HTTP 403 menunggu verifikasi', async () => st(await new Session().login('rizky.fauzan@gmail.com'), 403));
  const reg = (o = {}) => ({ role: 'mahasiswa', nama: 'Mahasiswa Uji ' + stamp, nim_nip: '99' + stamp + '01', email: `uji${stamp}@student.walisongo.ac.id`, no_whatsapp: '081234567890', fakultas: 'FST', prodi: 'Informatika', password: 'Sandi1234', konfirmasi_password: 'Sandi1234', setuju_kode_etik: true, setuju_siakad: true, ...o });
  await T('Autentikasi', 'Registrasi email kampus valid → langsung aktif', 'HTTP 200, status verified', async () => { const r = await anon.post('/api/auth/register', reg()); return r.status === 200 && r.data.status === 'verified' ? 'OK: akun aktif otomatis' : st(r, 200); });
  await T('Autentikasi', 'Akun hasil registrasi dapat login', 'HTTP 200', async () => st(await new Session().login(`uji${stamp}@student.walisongo.ac.id`, 'Sandi1234'), 200));
  await T('Validasi', 'Registrasi email duplikat', 'HTTP 409', async () => st(await anon.post('/api/auth/register', reg({ nim_nip: '98' + stamp + '02' })), 409));
  await T('Validasi', 'Registrasi kata sandi lemah (tanpa angka)', 'HTTP 422', async () => st(await anon.post('/api/auth/register', reg({ email: `a${stamp}@student.walisongo.ac.id`, password: 'sandisaja', konfirmasi_password: 'sandisaja' })), 422));
  await T('Validasi', 'Registrasi konfirmasi sandi tidak sama', 'HTTP 422', async () => st(await anon.post('/api/auth/register', reg({ email: `b${stamp}@student.walisongo.ac.id`, konfirmasi_password: 'Beda12345' })), 422));
  await T('Validasi', 'Registrasi nomor WhatsApp format salah', 'HTTP 422', async () => st(await anon.post('/api/auth/register', reg({ email: `c${stamp}@student.walisongo.ac.id`, no_whatsapp: '12345' })), 422));
  await T('Validasi', 'Registrasi tanpa menyetujui kode etik', 'HTTP 422', async () => st(await anon.post('/api/auth/register', reg({ email: `d${stamp}@student.walisongo.ac.id`, setuju_kode_etik: false })), 422));
  await T('Validasi', 'Registrasi mahasiswa tanpa NIM', 'HTTP 422', async () => st(await anon.post('/api/auth/register', reg({ email: `e${stamp}@student.walisongo.ac.id`, nim_nip: '' })), 422));
  let pendingId;
  await T('Autentikasi', 'Registrasi email non-kampus → status pending', 'HTTP 200, status pending', async () => { const r = await anon.post('/api/auth/register', reg({ email: `ext${stamp}@gmail.com`, nim_nip: '97' + stamp + '03' })); return r.status === 200 && r.data.status === 'pending' ? 'OK: menunggu verifikasi admin' : st(r, 200); });
  await T('Autentikasi', 'Akun pending tidak dapat login', 'HTTP 403', async () => st(await new Session().login(`ext${stamp}@gmail.com`, 'Sandi1234'), 403));
  await T('Verifikasi Admin', 'Admin menyetujui pendaftar pending', 'HTTP 200, status verified', async () => { pendingId = (await db.query('select id_user from users where email=$1', [`ext${stamp}@gmail.com`])).rows[0].id_user; const r = await admin.post(`/api/admin/users/${pendingId}`, { decision: 'approve' }); return r.status === 200 && r.data.status === 'verified' ? 'OK: akun diaktifkan' : st(r, 200); });
  await T('Verifikasi Admin', 'Pendaftar yang disetujui dapat login', 'HTTP 200', async () => st(await new Session().login(`ext${stamp}@gmail.com`, 'Sandi1234'), 200));
  await T('Verifikasi Admin', 'Memproses pendaftar yang sudah diproses', 'HTTP 409', async () => st(await admin.post(`/api/admin/users/${pendingId}`, { decision: 'reject' }), 409));

  /* ---------- HAK AKSES ---------- */
  await T('Hak Akses', 'Halaman tanpa login dialihkan ke /masuk', 'HTTP 307 → /masuk', async () => { const r = await anon.req('/etalase'); return r.status === 307 && r.location.includes('/masuk') ? 'OK: redirect /masuk' : `${r.status} ${r.location}`; });
  await T('Hak Akses', 'API tanpa login ditolak', 'HTTP 401', async () => st(await anon.post('/api/orders', {}), 401));
  await T('Hak Akses', 'Mahasiswa membuka /admin', 'Dialihkan ke /', async () => { const r = await ahmad.req('/admin'); return r.status === 307 && new URL(r.location, BASE).pathname === '/' ? 'OK: dialihkan ke /' : `${r.status} ${r.location}`; });
  await T('Hak Akses', 'Mahasiswa memanggil API moderasi admin', 'HTTP 403', async () => st(await ahmad.post('/api/admin/items/6', { decision: 'acc' }), 403));
  await T('Hak Akses', 'Mahasiswa memanggil API proses daur ulang', 'HTTP 403', async () => st(await ahmad.post('/api/recycle/2', { action: 'accept' }), 403));
  await T('Hak Akses', 'Mitra membuka /admin/laporan', 'Dialihkan ke /admin/daur-ulang', async () => { const r = await mitra.req('/admin/laporan'); return r.status === 307 && r.location.includes('/admin/daur-ulang') ? 'OK: dialihkan' : `${r.status} ${r.location}`; });
  await T('Hak Akses', 'Mitra mengunggah barang', 'HTTP 403', async () => st(await mitra.req('/api/items', { method: 'POST', form: itemForm() }), 403));
  await T('Hak Akses', 'Mitra mengakses API laporan admin', 'HTTP 403', async () => st(await mitra.post('/api/admin/reports/1', { action: 'investigasi' }), 403));
  await T('Hak Akses', 'Admin membuka dasbor /admin', 'HTTP 200', async () => st(await admin.req('/admin'), 200));

  /* ---------- JUAL BELI ---------- */
  const f = itemForm();
  let itemId;
  await T('Unggah Barang', 'Unggah tanpa foto', 'HTTP 422', async () => st(await ahmad.req('/api/items', { method: 'POST', form: itemForm({ _photo: false }) }), 422));
  await T('Validasi', 'Unggah barang jual dengan harga 0', 'HTTP 422', async () => st(await ahmad.req('/api/items', { method: 'POST', form: itemForm({ harga: '0' }) }), 422));
  await T('Validasi', 'Unggah deskripsi terlalu pendek', 'HTTP 422', async () => st(await ahmad.req('/api/items', { method: 'POST', form: itemForm({ deskripsi: 'pendek' }) }), 422));
  await T('Validasi', 'Unggah berkas bukan gambar (teks)', 'HTTP 422', async () => { const fd = itemForm({ _photo: false }); fd.append('foto', new Blob(['halo'], { type: 'text/plain' }), 'x.txt'); return st(await ahmad.req('/api/items', { method: 'POST', form: fd }), 422); });
  await T('Validasi', 'Unggah lebih dari 5 foto', 'HTTP 422', async () => { const fd = itemForm({ _photo: false }); for (let i = 0; i < 6; i++) fd.append('foto', new Blob([PNG], { type: 'image/png' }), `f${i}.png`); return st(await ahmad.req('/api/items', { method: 'POST', form: fd }), 422); });
  await T('Validasi', 'Harga katalog lebih kecil dari harga jual', 'HTTP 422', async () => st(await ahmad.req('/api/items', { method: 'POST', form: itemForm({ harga_asli: '1000' }) }), 422));
  await T('Unggah Barang', 'Unggah barang jual valid', 'HTTP 200, masuk antrean moderasi', async () => { const r = await ahmad.req('/api/items', { method: 'POST', form: f }); itemId = r.data?.id_item; const s = (await db.query('select status from items where id_item=$1', [itemId])).rows[0]?.status; return r.status === 200 && s === 'menunggu_moderasi' ? `OK: item #${itemId} status ${s}` : st(r, 200); });
  await T('Unggah Barang', 'Barang belum dimoderasi tidak tampil di etalase', 'Tidak ada di hasil etalase', async () => { const r = await farhan.req('/etalase?q=Pengujian+Otomatis'); return r.data.includes('Buku Uji Pengujian Otomatis') ? 'Muncul (salah)' : 'OK: tidak tampil'; });
  await T('Unggah Barang', 'Pengguna lain membuka detail barang belum tayang', 'HTTP 404', async () => st(await farhan.req(`/barang/${itemId}`), 404));
  await T('Moderasi', 'Admin minta revisi tanpa catatan', 'HTTP 422', async () => st(await admin.post(`/api/admin/items/${itemId}`, { decision: 'revisi' }), 422));
  await T('Moderasi', 'Admin ACC & terbitkan', 'HTTP 200, status tersedia', async () => { const r = await admin.post(`/api/admin/items/${itemId}`, { decision: 'acc' }); return r.status === 200 && r.data.status === 'tersedia' ? 'OK: tayang di etalase' : st(r, 200); });
  await T('Moderasi', 'Moderasi ulang barang yang sudah diputuskan', 'HTTP 409', async () => st(await admin.post(`/api/admin/items/${itemId}`, { decision: 'acc' }), 409));
  await T('Moderasi', 'Barang terbit tampil di etalase & log moderasi tercatat', 'Tampil + 1 log', async () => { const r = await farhan.req('/etalase?q=Pengujian+Otomatis'); const l = (await db.query('select count(*)::int n from moderation_logs where id_item=$1', [itemId])).rows[0].n; return r.data.includes('Buku Uji Pengujian Otomatis') && l === 1 ? 'OK: tampil, 1 log' : `tampil=${r.data.includes('Buku Uji')} log=${l}`; });
  await T('Pesanan', 'Pemilik memesan barang sendiri', 'HTTP 422', async () => st(await ahmad.post('/api/orders', { id_item: itemId, id_titik_temu: 1 }), 422));
  await T('Pesanan', 'Pembeli tanpa memilih titik temu', 'HTTP 422', async () => st(await farhan.post('/api/orders', { id_item: itemId }), 422));
  await T('Pesanan', 'Tawaran melebihi harga jual', 'HTTP 422', async () => st(await farhan.post('/api/orders', { id_item: itemId, id_titik_temu: 1, harga_tawar: 99999 }), 422));
  let o1, o2;
  await T('Pesanan', 'Pembeli A (Farhan) memesan dengan tawaran Rp 25.000', 'HTTP 200, status menunggu', async () => { const r = await farhan.post('/api/orders', { id_item: itemId, id_titik_temu: 1, harga_tawar: 25000, pesan: 'Boleh nego?' }); o1 = r.data.id_order; return r.status === 200 ? `OK: ${r.data.kode_transaksi}` : st(r, 200); });
  await T('Pesanan', 'Pesanan ganda oleh pembeli yang sama', 'HTTP 409', async () => st(await farhan.post('/api/orders', { id_item: itemId, id_titik_temu: 1 }), 409));
  await T('Pesanan', 'Pembeli B (Zulfa) memesan barang yang sama', 'HTTP 200', async () => { const r = await zulfa.post('/api/orders', { id_item: itemId, id_titik_temu: 2 }); o2 = r.data.id_order; return st(r, 200); });
  await T('Notifikasi', 'Penjual menerima notifikasi pesanan baru', '≥ 2 notifikasi pesanan', async () => { const n = (await db.query("select count(*)::int n from notifications where id_user=2 and judul like 'Pesanan baru%' and dibaca=false")).rows[0].n; return n >= 2 ? `OK: ${n} notifikasi` : `n=${n}`; });
  await T('Pesanan', 'Pembeli mencoba menyetujui pesanannya sendiri', 'HTTP 403', async () => st(await farhan.post(`/api/orders/${o1}`, { action: 'approve' }), 403));
  await T('Pesanan', 'Pihak ketiga mengakses pesanan', 'HTTP 403', async () => st(await dina.post(`/api/orders/${o1}`, { action: 'cancel' }), 403));
  await T('Pesanan', 'Penjual menyetujui pesanan A', 'HTTP 200, PIN dibuat, barang dipesan', async () => { const r = await ahmad.post(`/api/orders/${o1}`, { action: 'approve' }); const q = (await db.query('select o.kode_pin, o.status, i.status istatus, (select status from orders where id_order=$2) o2 from orders o join items i using(id_item) where o.id_order=$1', [o1, o2])).rows[0]; return r.status === 200 && /^\d{4}$/.test(q.kode_pin) && q.istatus === 'dipesan' && q.o2 === 'batal' ? `OK: PIN ${q.kode_pin}, item dipesan, pesanan B otomatis batal` : JSON.stringify(q); });
  await T('Pesanan', 'Memesan barang yang sudah dipesan', 'HTTP 409', async () => st(await dina.post('/api/orders', { id_item: itemId, id_titik_temu: 1 }), 409));
  await T('Ulasan', 'Beri ulasan sebelum transaksi selesai', 'HTTP 409', async () => st(await farhan.post('/api/reviews', { id_order: o1, rating: 5 }), 409));
  await T('Pesanan', 'Konfirmasi serah terima oleh pembeli (belum kedua pihak)', 'Status tetap disetujui', async () => { const r = await farhan.post(`/api/orders/${o1}`, { action: 'confirm' }); return r.status === 200 && r.data.status === 'disetujui' ? 'OK: menunggu pihak lain' : st(r, 200); });
  await T('Pesanan', 'Konfirmasi oleh penjual → transaksi selesai', 'Status selesai, barang selesai', async () => { const r = await ahmad.post(`/api/orders/${o1}`, { action: 'confirm' }); const s = (await db.query('select status from items where id_item=$1', [itemId])).rows[0].status; return r.data.status === 'selesai' && s === 'selesai' ? 'OK: pesanan & barang selesai' : `${r.data.status}/${s}`; });
  await T('Ulasan', 'Rating di luar 1–5 (6)', 'HTTP 422', async () => st(await farhan.post('/api/reviews', { id_order: o1, rating: 6 }), 422));
  await T('Ulasan', 'Pembeli memberi rating 5', 'HTTP 200', async () => st(await farhan.post('/api/reviews', { id_order: o1, rating: 5, komentar: 'Mantap, sesuai deskripsi.' }), 200));
  await T('Ulasan', 'Ulasan ganda pada pesanan yang sama', 'HTTP 409', async () => st(await farhan.post('/api/reviews', { id_order: o1, rating: 4 }), 409));
  await T('Ulasan', 'Pihak ketiga memberi ulasan', 'HTTP 403', async () => st(await dina.post('/api/reviews', { id_order: o1, rating: 5 }), 403));
  await T('Pengolahan Data', 'Rating penjual dihitung dari view v_rating_user', 'jumlah ulasan Ahmad ≥ 2', async () => { const r = (await db.query('select * from v_rating_user where id_user=2')).rows[0]; return r.jumlah_ulasan >= 2 ? `OK: rata-rata ${r.rata_rating} dari ${r.jumlah_ulasan} ulasan` : JSON.stringify(r); });

  /* ---------- CHAT ---------- */
  await T('Chat', 'Kirim pesan teks valid', 'HTTP 200', async () => st(await dina.post('/api/chat', { id_item: 3, id_penerima: 4, isi: 'Halo, kalkulatornya masih ada?' }), 200));
  await T('Chat', 'Pesan kosong', 'HTTP 422', async () => st(await dina.post('/api/chat', { id_item: 3, id_penerima: 4, isi: '   ' }), 422));
  await T('Chat', 'Tawaran melebihi harga', 'HTTP 422', async () => st(await dina.post('/api/chat', { id_item: 3, id_penerima: 4, isi: 'tawar', tipe: 'tawaran', nominal: 500000 }), 422));
  await T('Chat', 'Tawaran valid', 'HTTP 200', async () => st(await dina.post('/api/chat', { id_item: 3, id_penerima: 4, isi: 'Boleh Rp 100.000?', tipe: 'tawaran', nominal: 100000 }), 200));
  await T('Chat', 'Pembeli mencoba mengirim "deal"', 'HTTP 403', async () => st(await dina.post('/api/chat', { id_item: 3, id_penerima: 4, isi: 'deal', tipe: 'deal', nominal: 100000 }), 403));
  await T('Chat', 'Penjual menyetujui kesepakatan (deal)', 'HTTP 200', async () => st(await farhan.post('/api/chat', { id_item: 3, id_penerima: 9, isi: 'Deal ya', tipe: 'deal', nominal: 100000 }), 200));
  await T('Chat', 'Percakapan antar dua non-pemilik barang', 'HTTP 403', async () => st(await dina.post('/api/chat', { id_item: 3, id_penerima: 3, isi: 'halo' }), 403));
  await T('Chat', 'Mengirim pesan ke diri sendiri', 'HTTP 422', async () => st(await dina.post('/api/chat', { id_item: 3, id_penerima: 9, isi: 'halo' }), 422));
  await T('Chat', 'Membaca riwayat percakapan (polling)', 'HTTP 200, ≥ 3 pesan', async () => { const r = await dina.req('/api/chat?item=3&with=4'); return r.status === 200 && r.data.messages.length >= 3 ? `OK: ${r.data.messages.length} pesan` : st(r, 200); });
  await T('Chat', 'Pihak ketiga membaca percakapan orang lain', 'HTTP 403', async () => st(await zulfa.req('/api/chat?item=3&with=9'), 403));

  /* ---------- DONASI ---------- */
  let dId, dA, dB;
  await T('Donasi', 'Unggah donasi dengan harga diisi → dipaksa Rp 0', 'HTTP 200, harga = 0', async () => { const r = await ahmad.req('/api/items', { method: 'POST', form: itemForm({ jenis_penawaran: 'donasi', judul: 'Donasi Uji Modul Kuliah', harga: '50000' }) }); dId = r.data.id_item; const h = (await db.query('select harga from items where id_item=$1', [dId])).rows[0].harga; return r.status === 200 && Number(h) === 0 ? 'OK: harga disimpan 0' : `harga=${h}`; });
  await T('Donasi', 'Admin menerbitkan donasi', 'HTTP 200', async () => st(await admin.post(`/api/admin/items/${dId}`, { decision: 'acc' }), 200));
  await T('Donasi', 'Dua penerima mengajukan permohonan', 'HTTP 200 ×2', async () => { const a = await dina.post('/api/orders', { id_item: dId, id_titik_temu: 1 }); const b = await zulfa.post('/api/orders', { id_item: dId, id_titik_temu: 1 }); dA = a.data.id_order; dB = b.data.id_order; return a.status === 200 && b.status === 200 ? 'OK: 2 permohonan' : `${a.status}/${b.status}`; });
  await T('Donasi', 'Donatur memilih satu penerima', 'Pilihan disetujui, pemohon lain batal', async () => { await ahmad.post(`/api/orders/${dA}`, { action: 'approve' }); const s = (await db.query('select id_order,status from orders where id_order in ($1,$2) order by id_order', [dA, dB])).rows; return s[0].status === 'disetujui' && s[1].status === 'batal' ? 'OK: A disetujui, B batal' : JSON.stringify(s); });
  await T('Pesanan', 'Penjual membatalkan pesanan disetujui → barang tersedia lagi', 'item kembali tersedia', async () => { await ahmad.post(`/api/orders/${dA}`, { action: 'cancel', alasan: 'Uji batal' }); const s = (await db.query('select status from items where id_item=$1', [dId])).rows[0].status; return eq(s, 'tersedia'); });
  await T('Unggah Barang', 'Pemilik membatalkan/menonaktifkan barang', 'HTTP 200, status dibatalkan', async () => { const r = await ahmad.req(`/api/items/${dId}`, { method: 'DELETE' }); const s = (await db.query('select status from items where id_item=$1', [dId])).rows[0].status; return r.status === 200 && s === 'dibatalkan' ? 'OK: dinonaktifkan' : st(r, 200); });
  await T('Unggah Barang', 'Bukan pemilik menonaktifkan barang', 'HTTP 403', async () => st(await dina.req('/api/items/3', { method: 'DELETE' }), 403));
  await T('Unggah Barang', 'Pemilik merevisi barang perlu_revisi → kembali ke moderasi', 'status menunggu_moderasi', async () => { const r = await ahmad.req('/api/items/7', { method: 'PUT', form: itemForm({ _photo: false, judul: 'Jas Almamater Revisi Uji', jenis_penawaran: 'jual' }) }); const s = (await db.query('select status, catatan_kurator from items where id_item=7')).rows[0]; return r.status === 200 && s.status === 'menunggu_moderasi' && !s.catatan_kurator ? 'OK: dikirim ulang ke kurator' : st(r, 200); });

  /* ---------- DAUR ULANG ---------- */
  const rf = (o = {}) => { const fd = new FormData(); const d = { jenis_limbah: 'kertas', estimasi_berat: '8', id_titik: '1', metode_serah: 'antar', catatan: 'uji', setuju_aman: 'true', ...o }; Object.entries(d).forEach(([k, v]) => fd.append(k, v)); if (o._p !== false) fd.append('foto', new Blob([PNG], { type: 'image/png' }), 'l.png'); return fd; };
  let rId;
  const saldo0 = Number((await db.query('select saldo_poin from v_eco_saldo where id_user=4')).rows[0].saldo_poin);
  await T('Daur Ulang', 'Pengajuan tanpa foto', 'HTTP 422', async () => st(await farhan.req('/api/recycle', { method: 'POST', form: rf({ _p: false }) }), 422));
  await T('Validasi', 'Estimasi berat 0 atau negatif', 'HTTP 422', async () => st(await farhan.req('/api/recycle', { method: 'POST', form: rf({ estimasi_berat: '-3' }) }), 422));
  await T('Validasi', 'Metode jemput untuk limbah ≤ 10 Kg', 'HTTP 422', async () => st(await farhan.req('/api/recycle', { method: 'POST', form: rf({ metode_serah: 'jemput' }) }), 422));
  await T('Validasi', 'E-waste dengan jumlah pecahan', 'HTTP 422', async () => st(await farhan.req('/api/recycle', { method: 'POST', form: rf({ jenis_limbah: 'ewaste', estimasi_berat: '1.5' }) }), 422));
  await T('Validasi', 'Pengajuan tanpa pernyataan bebas B3', 'HTTP 422', async () => st(await farhan.req('/api/recycle', { method: 'POST', form: rf({ setuju_aman: 'false' }) }), 422));
  await T('Daur Ulang', 'Pengajuan valid (kertas 8 Kg)', 'HTTP 200, status diajukan', async () => { const r = await farhan.req('/api/recycle', { method: 'POST', form: rf() }); rId = (await db.query("select id_setor from recycle_submissions where kode_setor=$1", [r.data.kode_setor])).rows[0].id_setor; return r.status === 200 ? `OK: ${r.data.kode_setor}` : st(r, 200); });
  await T('Daur Ulang', 'Selesaikan sebelum diterima/ditimbang', 'HTTP 409', async () => st(await mitra.post(`/api/recycle/${rId}`, { action: 'complete' }), 409));
  await T('Daur Ulang', 'Mitra menerima pengajuan', 'status diterima', async () => { const r = await mitra.post(`/api/recycle/${rId}`, { action: 'accept' }); return r.status === 200 && r.data.status === 'diterima' ? 'OK: diterima' : st(r, 200); });
  await T('Validasi', 'Timbang dengan berat negatif', 'HTTP 422', async () => st(await mitra.post(`/api/recycle/${rId}`, { action: 'weigh', berat: -2 }), 422));
  await T('Daur Ulang', 'Mitra menimbang 9 Kg → diproses', 'status diproses', async () => { const r = await mitra.post(`/api/recycle/${rId}`, { action: 'weigh', berat: 9 }); return r.status === 200 && r.data.status === 'diproses' ? `OK: estimasi ${r.data.poin_estimasi} poin` : st(r, 200); });
  await T('Pengolahan Data', 'Selesaikan → eco-poin = 9 Kg × 5 = 45', 'eco_poin 45, saldo +45', async () => { const r = await mitra.post(`/api/recycle/${rId}`, { action: 'complete' }); const s = Number((await db.query('select saldo_poin from v_eco_saldo where id_user=4')).rows[0].saldo_poin); return r.data.eco_poin === 45 && s === saldo0 + 45 ? `OK: +45 poin (saldo ${saldo0} → ${s})` : `${r.data.eco_poin} saldo ${s}`; });
  await T('Daur Ulang', 'Memproses ulang pengajuan yang sudah selesai', 'HTTP 409', async () => st(await mitra.post(`/api/recycle/${rId}`, { action: 'accept' }), 409));
  await T('Daur Ulang', 'Tolak pengajuan tanpa alasan', 'HTTP 422', async () => { const r = await dina.req('/api/recycle', { method: 'POST', form: rf({ id_titik: '2' }) }); const id = (await db.query("select id_setor from recycle_submissions where kode_setor=$1", [r.data.kode_setor])).rows[0].id_setor; return st(await mitra.post(`/api/recycle/${id}`, { action: 'reject' }), 422); });
  await T('Daur Ulang', 'Tukar poin melebihi saldo', 'HTTP 422', async () => st(await farhan.post('/api/recycle/redeem', { poin: 100000 }), 422));
  await T('Daur Ulang', 'Tukar poin bukan kelipatan 100', 'HTTP 422', async () => st(await farhan.post('/api/recycle/redeem', { poin: 50 }), 422));
  await T('Pengolahan Data', 'Tukar 400 poin (Ahmad, saldo 420) → saldo 20', 'saldo 20, nilai Rp 40.000', async () => { const r = await ahmad.post('/api/recycle/redeem', { poin: 400 }); return r.status === 200 && r.data.saldo_poin === 20 && r.data.nilai_rp === 40000 ? 'OK: saldo 20, Rp 40.000' : JSON.stringify(r.data); });

  /* ---------- LAPORAN ---------- */
  let repId;
  await T('Laporan', 'Laporan tanpa kategori', 'HTTP 422', async () => st(await dina.post('/api/reports', { id_terlapor: 4, id_item: 3 }), 422));
  await T('Laporan', 'Melaporkan diri sendiri', 'HTTP 422', async () => st(await dina.post('/api/reports', { id_terlapor: 9, kategori: 'ghosting' }), 422));
  await T('Laporan', 'Laporan valid (ghosting)', 'HTTP 200, kode ADU-', async () => { const r = await dina.post('/api/reports', { id_terlapor: 4, id_item: 3, kategori: 'ghosting', deskripsi: 'Tidak hadir di titik temu.' }); repId = (await db.query("select id_laporan from reports where kode_laporan=$1", [r.data.kode_laporan])).rows[0].id_laporan; return r.status === 200 && /^ADU-/.test(r.data.kode_laporan) ? `OK: ${r.data.kode_laporan}` : st(r, 200); });
  await T('Laporan', 'Laporan duplikat dalam 24 jam', 'HTTP 409', async () => st(await dina.post('/api/reports', { id_terlapor: 4, id_item: 3, kategori: 'ghosting' }), 409));
  await T('Laporan', 'Admin tidak boleh membuat laporan', 'HTTP 403', async () => st(await admin.post('/api/reports', { id_terlapor: 4, kategori: 'ghosting' }), 403));
  await T('Laporan', 'Admin memulai investigasi', 'HTTP 200', async () => st(await admin.post(`/api/admin/reports/${repId}`, { action: 'investigasi' }), 200));
  await T('Laporan', 'Admin membekukan akun terlapor → tidak bisa login', 'login ditolak 403', async () => { await admin.post(`/api/admin/reports/${repId}`, { action: 'bekukan' }); return st(await new Session().login(U.farhan), 403); });
  await T('Laporan', 'Admin memulihkan akun → bisa login lagi', 'login 200', async () => { await admin.post(`/api/admin/reports/${repId}`, { action: 'pulihkan' }); return st(await new Session().login(U.farhan), 200); });
  await T('Laporan', 'Selesaikan kasus tanpa ringkasan', 'HTTP 422', async () => st(await admin.post(`/api/admin/reports/${repId}`, { action: 'selesai' }), 422));
  await T('Laporan', 'Selesaikan kasus dengan ringkasan', 'HTTP 200, status selesai', async () => { const r = await admin.post(`/api/admin/reports/${repId}`, { action: 'selesai', tindakan: 'Peringatan diberikan.' }); const s = (await db.query('select status from reports where id_laporan=$1', [repId])).rows[0].status; return r.status === 200 && s === 'selesai' ? 'OK: selesai' : st(r, 200); });

  /* ---------- NOTIFIKASI & PROFIL ---------- */
  await T('Notifikasi', 'Tandai semua notifikasi dibaca', 'unread = 0', async () => { await ahmad.post('/api/notifications', { action: 'read_all' }); const n = (await db.query('select count(*)::int n from notifications where id_user=2 and not dibaca')).rows[0].n; return eq(n, 0); });
  await T('Notifikasi', 'Preferensi dimatikan → notifikasi kategori itu tidak dibuat', 'tidak ada notifikasi tawaran baru', async () => { await ahmad.post('/api/notifications', { action: 'prefs', prefs: { janji_cod: true, kurasi: true, pesan: false, poin: true } }); const before = (await db.query("select count(*)::int n from notifications where id_user=2 and tipe='tawaran'")).rows[0].n; await dina.post('/api/chat', { id_item: 9, id_penerima: 2, isi: 'Tawar', tipe: 'teks' }); await dina.req('/api/chat', { method: 'POST', json: { id_item: 8, id_penerima: 2, isi: 'nego', tipe: 'tawaran', nominal: 150000 } }); const after = (await db.query("select count(*)::int n from notifications where id_user=2 and tipe='tawaran'")).rows[0].n; await ahmad.post('/api/notifications', { action: 'prefs', prefs: { janji_cod: true, kurasi: true, pesan: true, poin: true } }); return eq(after, before); });
  await T('Profil', 'Ubah profil dengan WhatsApp tidak valid', 'HTTP 422', async () => st(await ahmad.req('/api/profile', { method: 'PUT', json: { no_whatsapp: 'abc' } }), 422));
  await T('Profil', 'Ubah profil valid', 'HTTP 200', async () => st(await ahmad.req('/api/profile', { method: 'PUT', json: { no_whatsapp: '081200000002', bio: 'Bio uji.', prodi: 'Teknik Lingkungan' } }), 200));

  /* ---------- HALAMAN (render) ---------- */
  for (const [who, s, paths] of [['mahasiswa', ahmad, ['/', '/etalase', '/etalase?jenis=donasi&kondisi=good&maxHarga=100000', '/barang/1', '/unggah', '/chat', '/chat?item=5&with=3', '/daur-ulang', '/profil', '/profil?tab=transaksi', '/profil?tab=donasi', '/profil?tab=pengaturan', '/notifikasi']], ['admin', admin, ['/admin', '/admin/moderasi', '/admin/daur-ulang', '/admin/laporan', '/admin/verifikasi']], ['mitra', mitra, ['/admin/daur-ulang']]]) {
    await T('Halaman', `Render halaman (${who}): ${paths.length} URL`, 'semua HTTP 200', async () => { const bad = []; for (const p of paths) { const r = await s.req(p); if (r.status !== 200) bad.push(`${p}=${r.status}`); } return bad.length ? bad.join(', ') : `OK: ${paths.length} halaman dimuat`; });
  }
  await T('Halaman', 'Halaman barang tidak ada', 'HTTP 404', async () => st(await ahmad.req('/barang/999999'), 404));
  await T('Halaman', 'Logout menghapus sesi', 'setelah logout /etalase → /masuk', async () => { const s = new Session(); await s.login(U.dewi); await s.post('/api/auth/logout'); const r = await s.req('/etalase'); return r.status === 307 ? 'OK: dialihkan ke /masuk' : String(r.status); });

  /* ---------- DATABASE ---------- */
  await T('Database', 'Constraint: rating di luar 1–5 ditolak database', 'error check constraint', async () => { try { await db.query('insert into reviews (id_order,id_penilai,id_dinilai,rating) values (4,3,2,9)'); return 'Seharusnya gagal'; } catch (e) { return e.code === '23514' ? 'OK: 23514 check_violation' : e.code; } });
  await T('Database', 'Constraint: barang jual harga 0 ditolak database', 'error check constraint', async () => { try { await db.query("insert into items (id_user,id_kategori,judul,deskripsi,harga,kondisi,jenis_penawaran) values (2,1,'x','y',0,'good','jual')"); return 'Seharusnya gagal'; } catch (e) { return e.code === '23514' ? 'OK: 23514 check_violation' : e.code; } });
  await T('Database', 'Constraint: pesanan aktif ganda ditolak (unique partial index)', 'error unique', async () => { try { await db.query("insert into orders (kode_transaksi,id_item,id_pembeli) values ('X1',1,3),('X2',1,3)"); return 'Seharusnya gagal'; } catch (e) { return e.code === '23505' ? 'OK: 23505 unique_violation' : e.code; } });
  await T('Database', 'Foreign key: barang dengan pemilik tidak ada ditolak', 'error FK', async () => { try { await db.query("insert into items (id_user,id_kategori,judul,deskripsi,harga,kondisi,jenis_penawaran) values (99999,1,'x','y',100,'good','jual')"); return 'Seharusnya gagal'; } catch (e) { return e.code === '23503' ? 'OK: 23503 foreign_key_violation' : e.code; } });
  await T('Database', 'Row Level Security aktif di semua tabel', '14 tabel relrowsecurity = true', async () => { const r = (await db.query("select count(*) filter (where relrowsecurity)::int on_, count(*)::int total from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r'")).rows[0]; return r.on_ === r.total && r.total === 14 ? `OK: ${r.on_}/${r.total} tabel` : JSON.stringify(r); });
  await T('Database', 'Kata sandi tersimpan sebagai hash bcrypt', 'semua diawali $2', async () => eq((await db.query("select count(*)::int n from users where password_hash not like '$2%'")).rows[0].n, 0));

  await db.end();
  if (server) server.kill('SIGTERM');

  /* ---------- LAPORAN ---------- */
  const pass = results.filter((r) => r.ok).length;
  console.log('\n' + results.map((r) => `${r.ok ? 'PASS' : 'FAIL'}  ${r.id}  [${r.group}] ${r.name}${r.ok ? '' : '\n        → ' + r.actual}`).join('\n'));
  console.log(`\nTotal: ${results.length} | Lulus: ${pass} | Gagal: ${results.length - pass}`);
  const esc = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const md = `# Hasil Pengujian ReWali\n\nDijalankan: ${new Date().toISOString()}  \nLingkungan: Next.js production build (\`next start\`) + PostgreSQL 16 lokal, data awal dari \`supabase/seed.sql\`.  \nMetode: black-box end-to-end melalui HTTP (skrip \`scripts/e2e-test.js\`).\n\n**Ringkasan: ${pass} dari ${results.length} kasus uji lulus.**\n\n| ID | Kelompok | Skenario | Hasil yang diharapkan | Hasil aktual | Status |\n|---|---|---|---|---|---|\n` + results.map((r) => `| ${r.id} | ${r.group} | ${esc(r.name)} | ${esc(r.expected)} | ${esc(r.actual)} | ${r.ok ? 'Lulus' : '**GAGAL**'} |`).join('\n') + '\n';
  fs.mkdirSync('docs', { recursive: true });
  fs.writeFileSync(path.join('docs', 'TEST_RESULTS.md'), md);
  process.exit(pass === results.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(2); });
