# ReWali — Sistem Informasi Jual Beli Barang Bekas & Daur Ulang UIN Walisongo

Aplikasi web **Tugas Kelompok 3 (Final Project) — Sistem Informasi Manajemen**.
Mengimplementasikan desain Figma ReWali menjadi aplikasi yang berjalan penuh: tampilan, database, fitur utama sesuai proposal, pengolahan data, hak akses 4 peran, serta validasi & pengujian.

| Lapisan | Teknologi |
|---|---|
| Web (frontend + backend) | Next.js 14 (App Router), React 18, Tailwind CSS |
| Database | PostgreSQL di **Supabase** (+ Supabase Storage untuk foto) |
| Hosting | **Vercel** |
| Auth | Cookie sesi JWT (jose) + bcrypt; kontrol akses berbasis peran |
| Validasi | zod (server) + validasi form (client) + constraint database |

> Perubahan dari proposal: proposal merencanakan Laravel + MySQL. Karena target hosting Vercel (tidak mendukung PHP) dan Supabase (PostgreSQL), implementasi memakai Next.js + PostgreSQL. Seluruh tabel, alur bisnis, dan peran tetap sama (lihat `docs/DATABASE.md`).

## Akun demo (kata sandi semua: `Rewali123!`)

| Peran | Email | Untuk mendemokan |
|---|---|---|
| Mahasiswa | `ahmad.fauzi@student.walisongo.ac.id` | Unggah, pesan, chat, daur ulang, profil |
| Mahasiswa | `zulfa.nadia@student.walisongo.ac.id`, `farhan.maulana@student.walisongo.ac.id`, `dina.aprilia@student.walisongo.ac.id` | Lawan transaksi |
| Dosen/Tendik | `khaerul.wafi@walisongo.ac.id` | Peran dosen/tendik |
| Admin | `zian.mustoga@walisongo.ac.id` | Verifikasi, moderasi, aduan, daur ulang |
| Mitra | `mitra@banksampah-uinw.id` | Memproses pengajuan daur ulang |

Hapus/ubah akun demo sebelum dipakai di luar keperluan penilaian.

## Fitur → halaman

| Fitur proposal | Halaman / endpoint |
|---|---|
| Registrasi & login (email kampus / NIM, verifikasi admin) | `/daftar`, `/masuk`, `/admin/verifikasi` |
| Etalase, pencarian, filter (kategori, harga, kondisi, titik temu) | `/`, `/etalase`, `/barang/[id]` |
| Unggah barang (jual/donasi, 1–5 foto) + edit/revisi | `/unggah`, `/profil` |
| Moderasi admin (ACC / revisi / tolak + log) | `/admin`, `/admin/moderasi` |
| Chat & tawar-menawar (tanpa membagikan nomor HP) | `/chat` |
| Pemesanan & COD kampus (PIN, konfirmasi dua pihak) | `/barang/[id]`, `/profil?tab=transaksi` |
| Donasi (beberapa pemohon, donatur memilih satu) | alur yang sama dengan pesanan |
| Pengajuan daur ulang + eco-poin + tukar kupon | `/daur-ulang`, `/admin/daur-ulang` |
| Rating & ulasan | modal "Beri Rating" setelah transaksi selesai |
| Laporan/aduan + tindakan admin (peringatan, bekukan, blokir) | modal di `/chat`, `/admin/laporan` |
| Notifikasi + preferensi | `/notifikasi` |
| Dasbor admin / mitra | `/admin/*` |

Hak akses (sesuai matriks proposal): mahasiswa & dosen/tendik bertransaksi; mitra hanya `/admin/daur-ulang` (terbatas pada drop point miliknya); admin semua panel. Ditegakkan di tiga lapis: middleware, layout/halaman, dan setiap API (`403`).

## Menjalankan secara lokal

Prasyarat: Node.js ≥ 18.17 dan PostgreSQL (atau gunakan database Supabase langsung).

```bash
npm install
cp .env.example .env.local        # isi DATABASE_URL & AUTH_SECRET
npm run db:setup                  # membuat tabel + data demo
npm run dev                       # http://localhost:3000
```

Postgres lokal tanpa SSL: `DATABASE_SSL=false`. `npm run db:reset` membuat ulang seluruh data demo.

## Deploy: Supabase (database) → Vercel (web)

### 1. Supabase
1. Buat project di https://supabase.com (catat **Database password**; pilih region terdekat, mis. Singapore).
2. **SQL Editor → New query**: tempel isi `supabase/schema.sql` → **Run** (konfirmasi peringatan "destructive" karena ada `drop table if exists`). Lalu query baru: tempel `supabase/seed.sql` → **Run**.
   *(Alternatif lewat terminal: set `DATABASE_URL` Supabase di `.env.local`, lalu `npm run db:setup`.)*
3. **Storage → New bucket**: nama `item-images`, centang **Public bucket**.
4. Kumpulkan nilai berikut:
   - `DATABASE_URL`: tombol **Connect** → **Transaction pooler** (port **6543**). Ganti `[YOUR-PASSWORD]`. *Jangan* pakai "Direct connection" — hanya IPv6 dan tidak bisa dijangkau dari Vercel.
   - `SUPABASE_URL`: Project Settings → API → Project URL.
   - `SUPABASE_SERVICE_ROLE_KEY`: Project Settings → API Keys → `service_role` (atau *secret key*). **Rahasia — hanya di server/Vercel, jangan di-commit.**

### 2. Vercel
1. Push folder ini ke repository GitHub (`.env.local` sudah di-`.gitignore`).
2. https://vercel.com → **Add New → Project** → import repo. Framework otomatis terdeteksi (Next.js).
3. **Environment Variables**:

| Nama | Nilai |
|---|---|
| `DATABASE_URL` | connection string Transaction pooler |
| `AUTH_SECRET` | hasil `openssl rand -base64 32` (wajib; tanpa ini aplikasi menolak berjalan di Vercel) |
| `SUPABASE_URL` | Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | service role key |
| `SUPABASE_BUCKET` | `item-images` |

4. **Deploy**. Buka `https://<project>.vercel.app/api/health` → harus menampilkan `"database":"terhubung"`. Lalu masuk dengan akun demo.

`vercel.json` memilih region fungsi `sin1` (Singapura) agar dekat dengan database Supabase di Singapura; ubah bila region Supabase Anda berbeda.

### Masalah umum
| Gejala | Penyebab / solusi |
|---|---|
| `/api/health` 500 / timeout | `DATABASE_URL` salah, memakai Direct connection, atau password mengandung karakter khusus (URL-encode, mis. `@` → `%40`). |
| Foto gagal diunggah | Bucket belum dibuat/publik, atau `SUPABASE_URL`/`SERVICE_ROLE_KEY` salah. Jika dikosongkan, foto disimpan sebagai data-URL di database (hanya demo). |
| Tabel muncul "unrestricted" di Supabase | Jalankan ulang `schema.sql`; RLS diaktifkan di akhir skrip. Aplikasi memakai koneksi server sehingga tidak terpengaruh. |
| Login selalu gagal setelah deploy | `AUTH_SECRET` belum diisi/di-redeploy; atau `seed.sql` belum dijalankan. |

## Pengujian

```bash
npm run build
npm test      # 120 kasus uji end-to-end; menulis docs/TEST_RESULTS.md
```
Pengujian menjalankan server produksi dan memanggil aplikasi lewat HTTP (autentikasi, hak akses, validasi, alur jual-beli, donasi, daur ulang, aduan, constraint database, RLS). **Jalankan hanya pada database lokal/uji**, karena menambah data. Hasil terakhir: `docs/TEST_RESULTS.md`.

## Struktur proyek

```
app/                 halaman (App Router) + app/api/* (REST JSON)
  (auth)/            masuk, daftar
  (app)/             beranda, etalase, barang, unggah, chat, daur-ulang, profil, notifikasi
  admin/             beranda/moderasi, daur-ulang, laporan, verifikasi
components/          komponen UI (server) dan interaktif (client)
lib/                 db, auth, validators (zod), queries, services/* (aturan bisnis)
supabase/            schema.sql, seed.sql
scripts/             db-setup.js, e2e-test.js
docs/                DATABASE.md, DEMO_SCRIPT.md, PROMPT_LOG.md, TEST_RESULTS.md
```

## Batasan prototype (jujur)
- **SSO UIN & Google** disimulasikan (tombol menampilkan pesan). Verifikasi dilakukan lewat domain email `walisongo.ac.id` + verifikasi manual admin; tidak ada integrasi SIAKAD nyata dan tidak ada pengiriman email.
- Tautan "Lupa kata sandi", "Kirim foto tambahan" di chat, "Simpan draf", peta drop point, dan jadwal angkut vendor pada desain Figma **belum diimplementasikan**.
- Pembatas percobaan login bersifat per-instance (memori), cukup untuk demo; produksi sebaiknya memakai Redis/Upstash.
- Foto seed berasal dari tangkapan desain Figma dan dipakai berulang pada beberapa barang.
