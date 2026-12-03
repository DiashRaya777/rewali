# Hasil Pengujian ReWali

Dijalankan: 2026-12-03T12:25:59.955Z  
Lingkungan: Next.js production build (`next start`) + PostgreSQL 16 lokal, data awal dari `supabase/seed.sql`.  
Metode: black-box end-to-end melalui HTTP (skrip `scripts/e2e-test.js`).

**Ringkasan: 120 dari 120 kasus uji lulus.**

| ID | Kelompok | Skenario | Hasil yang diharapkan | Hasil aktual | Status |
|---|---|---|---|---|---|
| T01 | Autentikasi | Health check & koneksi database | HTTP 200, database terhubung | 19 pengguna, 18 barang | Lulus |
| T02 | Autentikasi | Login mahasiswa dengan email & sandi benar | HTTP 200, cookie sesi terpasang, redirect / | login berhasil, redirect / | Lulus |
| T03 | Autentikasi | Login admin dialihkan ke /admin | redirect /admin | Sesuai | Lulus |
| T04 | Autentikasi | Login mitra dialihkan ke /admin/daur-ulang | redirect /admin/daur-ulang | Sesuai | Lulus |
| T05 | Autentikasi | Login dengan NIM | HTTP 200 | HTTP 200 | Lulus |
| T06 | Autentikasi | Login dengan kata sandi salah | HTTP 401, pesan error | HTTP 401 — Email/NIM atau kata sandi salah. | Lulus |
| T07 | Autentikasi | Login akun belum diverifikasi (pending) | HTTP 403 menunggu verifikasi | HTTP 403 — Akun Anda masih menunggu verifikasi admin (maksimal 1×24 jam kerja). | Lulus |
| T08 | Autentikasi | Registrasi email kampus valid → langsung aktif | HTTP 200, status verified | akun aktif otomatis | Lulus |
| T09 | Autentikasi | Akun hasil registrasi dapat login | HTTP 200 | HTTP 200 | Lulus |
| T10 | Validasi | Registrasi email duplikat | HTTP 409 | HTTP 409 — Email sudah terdaftar. Silakan masuk. | Lulus |
| T11 | Validasi | Registrasi kata sandi lemah (tanpa angka) | HTTP 422 | HTTP 422 — Kata sandi harus memuat angka. | Lulus |
| T12 | Validasi | Registrasi konfirmasi sandi tidak sama | HTTP 422 | HTTP 422 — Konfirmasi kata sandi tidak sama. | Lulus |
| T13 | Validasi | Registrasi nomor WhatsApp format salah | HTTP 422 | HTTP 422 — Nomor WhatsApp harus diawali 08 (10-14 digit). | Lulus |
| T14 | Validasi | Registrasi tanpa menyetujui kode etik | HTTP 422 | HTTP 422 — Anda harus menyetujui Kode Etik Transaksi Sirkular. | Lulus |
| T15 | Validasi | Registrasi mahasiswa tanpa NIM | HTTP 422 | HTTP 422 — NIM wajib diisi. | Lulus |
| T16 | Autentikasi | Registrasi email non-kampus → status pending | HTTP 200, status pending | menunggu verifikasi admin | Lulus |
| T17 | Autentikasi | Akun pending tidak dapat login | HTTP 403 | HTTP 403 — Akun Anda masih menunggu verifikasi admin (maksimal 1×24 jam kerja). | Lulus |
| T18 | Verifikasi Admin | Admin menyetujui pendaftar pending | HTTP 200, status verified | akun diaktifkan | Lulus |
| T19 | Verifikasi Admin | Pendaftar yang disetujui dapat login | HTTP 200 | HTTP 200 | Lulus |
| T20 | Verifikasi Admin | Memproses pendaftar yang sudah diproses | HTTP 409 | HTTP 409 — Pendaftar ini sudah diproses. | Lulus |
| T21 | Hak Akses | Halaman tanpa login dialihkan ke /masuk | HTTP 307 → /masuk | redirect /masuk | Lulus |
| T22 | Hak Akses | API tanpa login ditolak | HTTP 401 | HTTP 401 — Sesi berakhir. Silakan masuk kembali. | Lulus |
| T23 | Hak Akses | Mahasiswa membuka /admin | Dialihkan ke / | dialihkan ke / | Lulus |
| T24 | Hak Akses | Mahasiswa memanggil API moderasi admin | HTTP 403 | HTTP 403 — Anda tidak memiliki hak akses untuk tindakan ini. | Lulus |
| T25 | Hak Akses | Mahasiswa memanggil API proses daur ulang | HTTP 403 | HTTP 403 — Anda tidak memiliki hak akses untuk tindakan ini. | Lulus |
| T26 | Hak Akses | Mitra membuka /admin/laporan | Dialihkan ke /admin/daur-ulang | dialihkan | Lulus |
| T27 | Hak Akses | Mitra mengunggah barang | HTTP 403 | HTTP 403 — Hanya mahasiswa dan dosen/tendik yang dapat melakukan tindakan ini. | Lulus |
| T28 | Hak Akses | Mitra mengakses API laporan admin | HTTP 403 | HTTP 403 — Anda tidak memiliki hak akses untuk tindakan ini. | Lulus |
| T29 | Hak Akses | Admin membuka dasbor /admin | HTTP 200 | HTTP 200 | Lulus |
| T30 | Unggah Barang | Unggah tanpa foto | HTTP 422 | HTTP 422 — Unggah minimal 1 foto barang. | Lulus |
| T31 | Validasi | Unggah barang jual dengan harga 0 | HTTP 422 | HTTP 422 — Harga jual minimal Rp 1.000. | Lulus |
| T32 | Validasi | Unggah deskripsi terlalu pendek | HTTP 422 | HTTP 422 — Deskripsi minimal 20 karakter agar pembeli yakin. | Lulus |
| T33 | Validasi | Unggah berkas bukan gambar (teks) | HTTP 422 | HTTP 422 — Format foto x.txt tidak didukung (gunakan JPG, PNG, atau WEBP). | Lulus |
| T34 | Validasi | Unggah lebih dari 5 foto | HTTP 422 | HTTP 422 — Maksimal 5 foto. | Lulus |
| T35 | Validasi | Harga katalog lebih kecil dari harga jual | HTTP 422 | HTTP 422 — Harga baru/katalog tidak boleh lebih kecil dari harga jual. | Lulus |
| T36 | Unggah Barang | Unggah barang jual valid | HTTP 200, masuk antrean moderasi | item #19 status menunggu_moderasi | Lulus |
| T37 | Unggah Barang | Barang belum dimoderasi tidak tampil di etalase | Tidak ada di hasil etalase | tidak tampil | Lulus |
| T38 | Unggah Barang | Pengguna lain membuka detail barang belum tayang | HTTP 404 | HTTP 404 | Lulus |
| T39 | Moderasi | Admin minta revisi tanpa catatan | HTTP 422 | HTTP 422 — Catatan wajib diisi (min. 5 karakter) untuk revisi/tolak. | Lulus |
| T40 | Moderasi | Admin ACC & terbitkan | HTTP 200, status tersedia | tayang di etalase | Lulus |
| T41 | Moderasi | Moderasi ulang barang yang sudah diputuskan | HTTP 409 | HTTP 409 — Barang ini tidak sedang menunggu moderasi. | Lulus |
| T42 | Moderasi | Barang terbit tampil di etalase & log moderasi tercatat | Tampil + 1 log | tampil, 1 log | Lulus |
| T43 | Pesanan | Pemilik memesan barang sendiri | HTTP 422 | HTTP 422 — Anda tidak dapat memesan barang milik sendiri. | Lulus |
| T44 | Pesanan | Pembeli tanpa memilih titik temu | HTTP 422 | HTTP 422 — Pilih titik temu COD. | Lulus |
| T45 | Pesanan | Tawaran melebihi harga jual | HTTP 422 | HTTP 422 — Tawaran harus antara Rp 1.000 dan Rp 30.000. | Lulus |
| T46 | Pesanan | Pembeli A (Farhan) memesan dengan tawaran Rp 25.000 | HTTP 200, status menunggu | TRX-2026-WLS-8806 | Lulus |
| T47 | Pesanan | Pesanan ganda oleh pembeli yang sama | HTTP 409 | HTTP 409 — Anda sudah mengajukan pesanan untuk barang ini. | Lulus |
| T48 | Pesanan | Pembeli B (Zulfa) memesan barang yang sama | HTTP 200 | HTTP 200 — Pesanan terkirim. Menunggu persetujuan penjual. | Lulus |
| T49 | Notifikasi | Penjual menerima notifikasi pesanan baru | ≥ 2 notifikasi pesanan | 2 notifikasi | Lulus |
| T50 | Pesanan | Pembeli mencoba menyetujui pesanannya sendiri | HTTP 403 | HTTP 403 — Hanya penjual/donatur yang dapat menyetujui pesanan. | Lulus |
| T51 | Pesanan | Pihak ketiga mengakses pesanan | HTTP 403 | HTTP 403 — Anda bukan pihak dalam pesanan ini. | Lulus |
| T52 | Pesanan | Penjual menyetujui pesanan A | HTTP 200, PIN dibuat, barang dipesan | PIN 5127, item dipesan, pesanan B otomatis batal | Lulus |
| T53 | Pesanan | Memesan barang yang sudah dipesan | HTTP 409 | HTTP 409 — Barang sudah tidak tersedia (sedang dipesan / terjual). | Lulus |
| T54 | Ulasan | Beri ulasan sebelum transaksi selesai | HTTP 409 | HTTP 409 — Ulasan hanya dapat diberikan setelah transaksi selesai. | Lulus |
| T55 | Pesanan | Konfirmasi serah terima oleh pembeli (belum kedua pihak) | Status tetap disetujui | menunggu pihak lain | Lulus |
| T56 | Pesanan | Konfirmasi oleh penjual → transaksi selesai | Status selesai, barang selesai | pesanan & barang selesai | Lulus |
| T57 | Ulasan | Rating di luar 1–5 (6) | HTTP 422 | HTTP 422 — Rating maksimal 5. | Lulus |
| T58 | Ulasan | Pembeli memberi rating 5 | HTTP 200 | HTTP 200 — Terima kasih! Ulasan tersimpan. | Lulus |
| T59 | Ulasan | Ulasan ganda pada pesanan yang sama | HTTP 409 | HTTP 409 — Anda sudah memberi ulasan untuk transaksi ini. | Lulus |
| T60 | Ulasan | Pihak ketiga memberi ulasan | HTTP 403 | HTTP 403 — Anda bukan pihak dalam transaksi ini. | Lulus |
| T61 | Pengolahan Data | Rating penjual dihitung dari view v_rating_user | jumlah ulasan Ahmad ≥ 2 | rata-rata 5.0 dari 3 ulasan | Lulus |
| T62 | Chat | Kirim pesan teks valid | HTTP 200 | HTTP 200 | Lulus |
| T63 | Chat | Pesan kosong | HTTP 422 | HTTP 422 — Pesan tidak boleh kosong. | Lulus |
| T64 | Chat | Tawaran melebihi harga | HTTP 422 | HTTP 422 — Tawaran tidak boleh melebihi harga Rp 120.000. | Lulus |
| T65 | Chat | Tawaran valid | HTTP 200 | HTTP 200 | Lulus |
| T66 | Chat | Pembeli mencoba mengirim "deal" | HTTP 403 | HTTP 403 — Hanya penjual yang dapat menyetujui kesepakatan harga. | Lulus |
| T67 | Chat | Penjual menyetujui kesepakatan (deal) | HTTP 200 | HTTP 200 | Lulus |
| T68 | Chat | Percakapan antar dua non-pemilik barang | HTTP 403 | HTTP 403 — Percakapan harus melibatkan pemilik barang. | Lulus |
| T69 | Chat | Mengirim pesan ke diri sendiri | HTTP 422 | HTTP 422 — Tidak dapat mengirim pesan ke diri sendiri. | Lulus |
| T70 | Chat | Membaca riwayat percakapan (polling) | HTTP 200, ≥ 3 pesan | 3 pesan | Lulus |
| T71 | Chat | Pihak ketiga membaca percakapan orang lain | HTTP 403 | HTTP 403 — Percakapan harus melibatkan pemilik barang. | Lulus |
| T72 | Donasi | Unggah donasi dengan harga diisi → dipaksa Rp 0 | HTTP 200, harga = 0 | harga disimpan 0 | Lulus |
| T73 | Donasi | Admin menerbitkan donasi | HTTP 200 | HTTP 200 — Barang diterbitkan ke etalase. | Lulus |
| T74 | Donasi | Dua penerima mengajukan permohonan | HTTP 200 ×2 | 2 permohonan | Lulus |
| T75 | Donasi | Donatur memilih satu penerima | Pilihan disetujui, pemohon lain batal | A disetujui, B batal | Lulus |
| T76 | Pesanan | Penjual membatalkan pesanan disetujui → barang tersedia lagi | item kembali tersedia | Sesuai | Lulus |
| T77 | Unggah Barang | Pemilik membatalkan/menonaktifkan barang | HTTP 200, status dibatalkan | dinonaktifkan | Lulus |
| T78 | Unggah Barang | Bukan pemilik menonaktifkan barang | HTTP 403 | HTTP 403 — Anda bukan pemilik barang ini. | Lulus |
| T79 | Unggah Barang | Pemilik merevisi barang perlu_revisi → kembali ke moderasi | status menunggu_moderasi | dikirim ulang ke kurator | Lulus |
| T80 | Daur Ulang | Pengajuan tanpa foto | HTTP 422 | HTTP 422 — Unggah foto tumpukan limbah. | Lulus |
| T81 | Validasi | Estimasi berat 0 atau negatif | HTTP 422 | HTTP 422 — Estimasi berat harus lebih dari 0. | Lulus |
| T82 | Validasi | Metode jemput untuk limbah ≤ 10 Kg | HTTP 422 | HTTP 422 — Jemput hanya untuk limbah lebih dari 10 Kg. | Lulus |
| T83 | Validasi | E-waste dengan jumlah pecahan | HTTP 422 | HTTP 422 — Jumlah unit e-waste harus bilangan bulat. | Lulus |
| T84 | Validasi | Pengajuan tanpa pernyataan bebas B3 | HTTP 422 | HTTP 422 — Centang pernyataan limbah bebas B3 dan organik basah. | Lulus |
| T85 | Daur Ulang | Pengajuan valid (kertas 8 Kg) | HTTP 200, status diajukan | RW-DU-2026-008 | Lulus |
| T86 | Daur Ulang | Selesaikan sebelum diterima/ditimbang | HTTP 409 | HTTP 409 — Pengajuan harus berstatus "diproses" (sudah ditimbang) sebelum diselesaikan. | Lulus |
| T87 | Daur Ulang | Mitra menerima pengajuan | status diterima | diterima | Lulus |
| T88 | Validasi | Timbang dengan berat negatif | HTTP 422 | HTTP 422 — Berat aktual harus angka > 0. | Lulus |
| T89 | Daur Ulang | Mitra menimbang 9 Kg → diproses | status diproses | estimasi 45 poin | Lulus |
| T90 | Pengolahan Data | Selesaikan → eco-poin = 9 Kg × 5 = 45 | eco_poin 45, saldo +45 | +45 poin (saldo 0 → 45) | Lulus |
| T91 | Daur Ulang | Memproses ulang pengajuan yang sudah selesai | HTTP 409 | HTTP 409 — Hanya pengajuan berstatus "diajukan" yang dapat diterima. | Lulus |
| T92 | Daur Ulang | Tolak pengajuan tanpa alasan | HTTP 422 | HTTP 422 — Isi alasan penolakan (min. 5 karakter). | Lulus |
| T93 | Daur Ulang | Tukar poin melebihi saldo | HTTP 422 | HTTP 422 — Saldo poin tidak cukup (saldo 45). | Lulus |
| T94 | Daur Ulang | Tukar poin bukan kelipatan 100 | HTTP 422 | HTTP 422 — Penukaran minimal 100 poin dan kelipatan 100. | Lulus |
| T95 | Pengolahan Data | Tukar 400 poin (Ahmad, saldo 420) → saldo 20 | saldo 20, nilai Rp 40.000 | saldo 20, Rp 40.000 | Lulus |
| T96 | Laporan | Laporan tanpa kategori | HTTP 422 | HTTP 422 — Pilih kategori kendala. | Lulus |
| T97 | Laporan | Melaporkan diri sendiri | HTTP 422 | HTTP 422 — Anda tidak dapat melaporkan diri sendiri. | Lulus |
| T98 | Laporan | Laporan valid (ghosting) | HTTP 200, kode ADU- | ADU-2026-006 | Lulus |
| T99 | Laporan | Laporan duplikat dalam 24 jam | HTTP 409 | HTTP 409 — Laporan serupa sudah Anda kirim dan sedang ditindaklanjuti. | Lulus |
| T100 | Laporan | Admin tidak boleh membuat laporan | HTTP 403 | HTTP 403 — Admin menindaklanjuti laporan, bukan membuatnya. | Lulus |
| T101 | Laporan | Admin memulai investigasi | HTTP 200 | HTTP 200 — Investigasi dimulai. | Lulus |
| T102 | Laporan | Admin membekukan akun terlapor → tidak bisa login | login ditolak 403 | HTTP 403 — Akun Anda dibekukan sementara karena laporan pelanggaran. Hubungi admin. | Lulus |
| T103 | Laporan | Admin memulihkan akun → bisa login lagi | login 200 | HTTP 200 | Lulus |
| T104 | Laporan | Selesaikan kasus tanpa ringkasan | HTTP 422 | HTTP 422 — Isi ringkasan tindak lanjut (min. 5 karakter). | Lulus |
| T105 | Laporan | Selesaikan kasus dengan ringkasan | HTTP 200, status selesai | selesai | Lulus |
| T106 | Notifikasi | Tandai semua notifikasi dibaca | unread = 0 | Sesuai | Lulus |
| T107 | Notifikasi | Preferensi dimatikan → notifikasi kategori itu tidak dibuat | tidak ada notifikasi tawaran baru | Sesuai | Lulus |
| T108 | Profil | Ubah profil dengan WhatsApp tidak valid | HTTP 422 | HTTP 422 — Nomor WhatsApp harus diawali 08 (10-14 digit). | Lulus |
| T109 | Profil | Ubah profil valid | HTTP 200 | HTTP 200 — Profil diperbarui. | Lulus |
| T110 | Halaman | Render halaman (mahasiswa): 13 URL | semua HTTP 200 | 13 halaman dimuat | Lulus |
| T111 | Halaman | Render halaman (admin): 5 URL | semua HTTP 200 | 5 halaman dimuat | Lulus |
| T112 | Halaman | Render halaman (mitra): 1 URL | semua HTTP 200 | 1 halaman dimuat | Lulus |
| T113 | Halaman | Halaman barang tidak ada | HTTP 404 | HTTP 404 | Lulus |
| T114 | Halaman | Logout menghapus sesi | setelah logout /etalase → /masuk | dialihkan ke /masuk | Lulus |
| T115 | Database | Constraint: rating di luar 1–5 ditolak database | error check constraint | 23514 check_violation | Lulus |
| T116 | Database | Constraint: barang jual harga 0 ditolak database | error check constraint | 23514 check_violation | Lulus |
| T117 | Database | Constraint: pesanan aktif ganda ditolak (unique partial index) | error unique | 23505 unique_violation | Lulus |
| T118 | Database | Foreign key: barang dengan pemilik tidak ada ditolak | error FK | 23503 foreign_key_violation | Lulus |
| T119 | Database | Row Level Security aktif di semua tabel | 14 tabel relrowsecurity = true | 14/14 tabel | Lulus |
| T120 | Database | Kata sandi tersimpan sebagai hash bcrypt | semua diawali $2 | Sesuai | Lulus |
