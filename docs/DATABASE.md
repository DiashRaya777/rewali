# Dokumentasi Basis Data

PostgreSQL (Supabase). Skema lengkap: `supabase/schema.sql`. Data awal: `supabase/seed.sql`.

## ERD

```mermaid
erDiagram
  users ||--o{ items : "mengunggah"
  categories ||--o{ items : "mengelompokkan"
  meeting_points ||--o{ items : "titik temu"
  items ||--o{ item_images : "memiliki"
  items ||--o{ orders : "dipesan"
  users ||--o{ orders : "pembeli"
  meeting_points ||--o{ orders : "serah terima"
  orders ||--o{ reviews : "diulas"
  users ||--o{ reviews : "penilai/dinilai"
  users ||--o{ messages : "pengirim/penerima"
  items ||--o{ messages : "dibicarakan"
  users ||--o{ recycle_submissions : "mengajukan"
  recycle_points ||--o{ recycle_submissions : "tujuan"
  users ||--o{ recycle_points : "mitra"
  users ||--o{ eco_redemptions : "menukar poin"
  users ||--o{ reports : "pelapor/terlapor"
  orders ||--o{ reports : "terkait"
  users ||--o{ notifications : "menerima"
  items ||--o{ moderation_logs : "dikurasi"
```

## Tabel (14) dan perubahan terhadap proposal

| Tabel | Keterangan | Perubahan dari proposal |
|---|---|---|
| `users` | akun, peran, status verifikasi | + `status_akun` (aktif/dibekukan/diblokir), `pref_notif`, fakultas/prodi/WA, `verified_by` |
| `categories` | kategori barang | + `ikon`, `urutan` |
| `meeting_points` | titik temu COD resmi | **baru** (di proposal `titik_temu` hanya teks) |
| `items` | barang jual/donasi | status diperluas: `menunggu_moderasi`, `tersedia`, `dipesan`, `selesai`, `perlu_revisi`, `ditolak`, `dibatalkan`; + `harga_asli`, `boleh_nego`, `catatan_kurator`; jenis penawaran `jual`/`donasi` |
| `item_images` | foto barang | sama |
| `orders` | pesanan & permohonan donasi | + kode transaksi, PIN, konfirmasi dua pihak, harga sepakat |
| `messages` | chat | + `tipe` (teks/tawaran/deal), `nominal`, `dibaca` |
| `reviews` | rating 1–5 | + `id_dinilai`; unik per (order, penilai) |
| `recycle_points` | drop point mitra | + jam operasional, kapasitas, terisi |
| `recycle_submissions` | pengajuan daur ulang | berdiri sendiri sesuai Figma (jenis limbah, berat, foto, metode); `id_item` opsional; status + `ditolak`; poin dihitung saat selesai |
| `eco_redemptions` | penukaran poin | **baru** (1 poin = Rp 100) |
| `reports` | aduan | **baru** (ada di Figma, belum ada di proposal) |
| `notifications` | notifikasi | **baru** (ada di Figma) |
| `moderation_logs` | log transparansi kurasi | **baru** |

Daur ulang: pada proposal "daur ulang" adalah jenis penawaran barang. Desain Figma memperlakukannya sebagai formulir terpisah (jenis limbah, berat, drop point), sehingga diimplementasikan sebagai `recycle_submissions` mandiri.

View: `v_eco_saldo` (saldo poin = poin setoran selesai − penukaran), `v_rating_user` (rata-rata & jumlah ulasan).

## Aturan integritas di database
- `CHECK`: harga jual > 0, harga donasi = 0, rating 1–5, status/peran dalam daftar nilai.
- `UNIQUE` parsial: satu pesanan aktif per (barang, pembeli); satu ulasan per (order, penilai).
- `FOREIGN KEY` di semua relasi; `ON DELETE CASCADE` pada foto, notifikasi, log.
- RLS diaktifkan di semua tabel tanpa policy → API publik Supabase tidak dapat membaca data apa pun; aplikasi memakai koneksi server.

## Eco-poin
| Jenis | Poin | Satuan |
|---|---|---|
| Kertas & skripsi | 5 | Kg |
| Botol plastik PET | 10 | Kg |
| Kardus kemasan | 6 | Kg |
| E-waste | 50 | unit |

Poin = round(berat aktual × tarif), dikreditkan saat mitra menyelesaikan pengajuan.
