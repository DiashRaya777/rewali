# Dokumentasi Penggunaan AI (Vibe Coding)

Tugas ini membolehkan AI coding tools. Isi tabel berikut dengan prompt kunci yang benar-benar Anda gunakan, dan **catat apa yang Anda periksa/ubah sendiri**. Contoh baris sudah diisi sebagai acuan format.

| No | Tahap | Alat AI | Prompt kunci (ringkas) | Hasil | Verifikasi / perbaikan manual |
|---|---|---|---|---|---|
| 1 | Analisis desain | Claude | "Pelajari seluruh frame Figma ReWali dan susun daftar halaman, aksi, dan data yang dibutuhkan." | Daftar 16 halaman + kebutuhan data | Dicocokkan dengan proposal & laporan Tugas 2 |
| 2 | Perancangan basis data | Claude | "Perbaiki skema proposal agar mendukung moderasi, aduan, notifikasi, daur ulang sesuai Figma." | `supabase/schema.sql` (14 tabel) | Dijalankan di Supabase; diperiksa constraint & RLS |
| 3 | Implementasi | Claude | "Bangun aplikasi Next.js + Supabase + Vercel sesuai desain, dengan hak akses 4 peran." | Kode aplikasi | Dibaca & dijalankan lokal; dijelaskan per modul |
| 4 | Pengujian | Claude | "Tulis pengujian end-to-end untuk semua alur & validasi." | `scripts/e2e-test.js` (120 kasus) | Dijalankan; bug kode pembuatan kode transaksi ditemukan & diperbaiki |
| … | | | | | |

Catatan etika: bagian laporan wajib ditulis/dipahami sendiri oleh anggota kelompok; AI digunakan sebagai alat bantu.
