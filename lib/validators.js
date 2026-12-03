import { z } from 'zod';
import { CAMPUS_EMAIL, FAKULTAS, RECYCLE_TYPES, REPORT_CATEGORIES } from './constants';

const bool = z.preprocess((v) => v === true || v === 'true' || v === 'on' || v === '1', z.boolean());
const int = (msg) => z.coerce.number({ invalid_type_error: msg }).int(msg);

export const registerSchema = z
  .object({
    role: z.enum(['mahasiswa', 'dosen_tendik', 'mitra'], { errorMap: () => ({ message: 'Pilih status civitas.' }) }),
    nama: z.string().trim().min(3, 'Nama lengkap minimal 3 karakter.').max(100),
    nim_nip: z.string().trim().max(30).optional().or(z.literal('')),
    email: z.string().trim().toLowerCase().email('Format email tidak valid.').max(120),
    no_whatsapp: z.string().trim().regex(/^08\d{8,12}$/, 'Nomor WhatsApp harus diawali 08 (10-14 digit).'),
    fakultas: z.string().trim().optional().or(z.literal('')),
    prodi: z.string().trim().max(80).optional().or(z.literal('')),
    password: z
      .string()
      .min(8, 'Kata sandi minimal 8 karakter.')
      .regex(/[A-Za-z]/, 'Kata sandi harus memuat huruf.')
      .regex(/\d/, 'Kata sandi harus memuat angka.'),
    konfirmasi_password: z.string(),
    setuju_kode_etik: bool,
    setuju_siakad: bool,
  })
  .superRefine((d, ctx) => {
    if (d.password !== d.konfirmasi_password)
      ctx.addIssue({ code: 'custom', path: ['konfirmasi_password'], message: 'Konfirmasi kata sandi tidak sama.' });
    if (d.role !== 'mitra' && !d.nim_nip)
      ctx.addIssue({ code: 'custom', path: ['nim_nip'], message: d.role === 'mahasiswa' ? 'NIM wajib diisi.' : 'NIP wajib diisi.' });
    if (d.nim_nip && !/^\d{8,20}$/.test(d.nim_nip))
      ctx.addIssue({ code: 'custom', path: ['nim_nip'], message: 'NIM/NIP hanya angka (8-20 digit).' });
    if (d.role !== 'mitra' && !d.fakultas)
      ctx.addIssue({ code: 'custom', path: ['fakultas'], message: 'Pilih fakultas / unit.' });
    if (d.fakultas && !FAKULTAS.includes(d.fakultas))
      ctx.addIssue({ code: 'custom', path: ['fakultas'], message: 'Fakultas tidak dikenal.' });
    if (!d.setuju_kode_etik)
      ctx.addIssue({ code: 'custom', path: ['setuju_kode_etik'], message: 'Anda harus menyetujui Kode Etik Transaksi Sirkular.' });
    if (!d.setuju_siakad)
      ctx.addIssue({ code: 'custom', path: ['setuju_siakad'], message: 'Anda harus bersedia diverifikasi silang dengan SIAKAD.' });
  });

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Isi email kampus atau NIM/NIP.'),
  password: z.string().min(1, 'Isi kata sandi.'),
  remember: bool.optional(),
});

export const itemSchema = z
  .object({
    jenis_penawaran: z.enum(['jual', 'donasi'], { errorMap: () => ({ message: 'Pilih jenis penawaran.' }) }),
    judul: z.string().trim().min(5, 'Nama barang minimal 5 karakter.').max(150, 'Nama barang maksimal 150 karakter.'),
    id_kategori: int('Pilih kategori barang.').positive('Pilih kategori barang.'),
    fakultas_relevan: z.string().trim().max(60).optional().or(z.literal('')),
    kondisi: z.enum(['like_new', 'good', 'fair'], { errorMap: () => ({ message: 'Pilih kondisi fisik barang.' }) }),
    deskripsi: z.string().trim().min(20, 'Deskripsi minimal 20 karakter agar pembeli yakin.').max(1000, 'Deskripsi maksimal 1000 karakter.'),
    harga: z.coerce.number({ invalid_type_error: 'Harga harus berupa angka.' }).min(0, 'Harga tidak boleh negatif.').max(50000000, 'Harga terlalu besar.').default(0),
    harga_asli: z.preprocess((v) => (v === '' || v == null ? undefined : v), z.coerce.number().min(0).max(100000000).optional()),
    boleh_nego: bool.optional(),
    id_titik_temu: int('Pilih titik temu COD resmi.').positive('Pilih titik temu COD resmi.'),
  })
  .superRefine((d, ctx) => {
    if (d.jenis_penawaran === 'jual' && d.harga < 1000)
      ctx.addIssue({ code: 'custom', path: ['harga'], message: 'Harga jual minimal Rp 1.000.' });
    if (d.jenis_penawaran === 'jual' && d.harga_asli && d.harga_asli < d.harga)
      ctx.addIssue({ code: 'custom', path: ['harga_asli'], message: 'Harga baru/katalog tidak boleh lebih kecil dari harga jual.' });
  });

export const orderSchema = z.object({
  id_item: int('Barang tidak valid.').positive(),
  id_titik_temu: int('Pilih titik temu COD.').positive('Pilih titik temu COD.'),
  harga_tawar: z.preprocess((v) => (v === '' || v == null ? undefined : v), z.coerce.number().int().min(0).optional()),
  waktu_temu: z.string().optional().or(z.literal('')),
  pesan: z.string().trim().max(300, 'Pesan maksimal 300 karakter.').optional().or(z.literal('')),
});

export const messageSchema = z.object({
  id_item: int('Barang tidak valid.').positive(),
  id_penerima: int('Penerima tidak valid.').positive(),
  isi: z.string().trim().min(1, 'Pesan tidak boleh kosong.').max(1000, 'Pesan maksimal 1000 karakter.'),
  tipe: z.enum(['teks', 'tawaran', 'deal']).default('teks'),
  nominal: z.preprocess((v) => (v === '' || v == null ? undefined : v), z.coerce.number().int().min(1000, 'Nominal minimal Rp 1.000.').max(50000000).optional()),
});

export const reviewSchema = z.object({
  id_order: int('Pesanan tidak valid.').positive(),
  rating: int('Rating harus berupa angka 1-5.').min(1, 'Rating minimal 1.').max(5, 'Rating maksimal 5.'),
  komentar: z.string().trim().max(500, 'Komentar maksimal 500 karakter.').optional().or(z.literal('')),
});

export const recycleSchema = z
  .object({
    jenis_limbah: z.enum(Object.keys(RECYCLE_TYPES), { errorMap: () => ({ message: 'Pilih jenis limbah.' }) }),
    estimasi_berat: z.coerce.number({ invalid_type_error: 'Estimasi berat harus berupa angka.' }).positive('Estimasi berat harus lebih dari 0.').max(500, 'Maksimal 500 per pengajuan.'),
    id_titik: int('Pilih lokasi drop point.').positive('Pilih lokasi drop point.'),
    metode_serah: z.enum(['antar', 'jemput']).default('antar'),
    catatan: z.string().trim().max(200, 'Catatan maksimal 200 karakter.').optional().or(z.literal('')),
    foto: z.string().optional().or(z.literal('')),
    setuju_aman: bool,
  })
  .superRefine((d, ctx) => {
    if (!d.setuju_aman) ctx.addIssue({ code: 'custom', path: ['setuju_aman'], message: 'Centang pernyataan limbah bebas B3 dan organik basah.' });
    if (d.metode_serah === 'jemput' && !(d.jenis_limbah !== 'ewaste' && d.estimasi_berat > 10))
      ctx.addIssue({ code: 'custom', path: ['metode_serah'], message: 'Jemput hanya untuk limbah lebih dari 10 Kg.' });
    if (d.jenis_limbah === 'ewaste' && !Number.isInteger(d.estimasi_berat))
      ctx.addIssue({ code: 'custom', path: ['estimasi_berat'], message: 'Jumlah unit e-waste harus bilangan bulat.' });
  });

export const reportSchema = z.object({
  id_terlapor: int('Pihak terlapor tidak valid.').positive(),
  id_item: z.preprocess((v) => (v === '' || v == null ? undefined : v), z.coerce.number().int().positive().optional()),
  kategori: z.enum(Object.keys(REPORT_CATEGORIES), { errorMap: () => ({ message: 'Pilih kategori kendala.' }) }),
  deskripsi: z.string().trim().max(500, 'Keterangan maksimal 500 karakter.').optional().or(z.literal('')),
});
