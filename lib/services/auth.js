import bcrypt from 'bcryptjs';
import { query, queryOne } from '../db';
import { ApiError } from '../api';
import { CAMPUS_EMAIL } from '../constants';
import { registerSchema, loginSchema } from '../validators';
import { notifyAdmins } from '../notify';

// Pembatas percobaan login sederhana (per instance). Untuk produksi besar gunakan Redis/Upstash.
const attempts = (globalThis.__rewaliAttempts ||= new Map());
const MAX_TRY = 8;
const WINDOW_MS = 10 * 60 * 1000;

export async function registerUser(input) {
  const d = registerSchema.parse(input);
  const campusEmail = CAMPUS_EMAIL.test(d.email);
  const autoVerified = campusEmail && d.role !== 'mitra';

  const dupEmail = await queryOne('select 1 from users where email = $1', [d.email]);
  if (dupEmail) throw new ApiError(409, 'Email sudah terdaftar. Silakan masuk.', { email: 'Email sudah terdaftar.' });
  if (d.nim_nip) {
    const dupNim = await queryOne('select 1 from users where nim_nip = $1', [d.nim_nip]);
    if (dupNim) throw new ApiError(409, 'NIM/NIP sudah terdaftar.', { nim_nip: 'NIM/NIP sudah terdaftar.' });
  }

  const hash = await bcrypt.hash(d.password, 10);
  const user = await queryOne(
    `insert into users (nama,email,password_hash,nim_nip,no_whatsapp,fakultas,prodi,role,status_verifikasi,verified_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id_user, status_verifikasi`,
    [d.nama, d.email, hash, d.nim_nip || null, d.no_whatsapp, d.fakultas || null, d.prodi || null, d.role,
     autoVerified ? 'verified' : 'pending', autoVerified ? new Date() : null]
  );
  if (!autoVerified) {
    await notifyAdmins(query, {
      tipe: 'info', judul: 'Permohonan verifikasi civitas baru',
      isi: `${d.nama} (${d.role}) mendaftar dengan email non-kampus dan menunggu verifikasi.`, tautan: '/admin/verifikasi',
    });
  }
  return {
    ok: true,
    status: user.status_verifikasi,
    message: autoVerified
      ? 'Akun berhasil dibuat dan langsung aktif (email kampus). Silakan masuk.'
      : 'Pendaftaran diterima. Akun akan diverifikasi silang oleh admin maksimal 1×24 jam kerja.',
  };
}

export async function authenticate(input) {
  const d = loginSchema.parse(input);
  const key = d.identifier.toLowerCase();
  const rec = attempts.get(key);
  if (rec && rec.count >= MAX_TRY && Date.now() - rec.first < WINDOW_MS)
    throw new ApiError(429, 'Terlalu banyak percobaan masuk. Coba lagi dalam 10 menit.');

  const user = await queryOne('select * from users where lower(email) = $1 or nim_nip = $2', [key, d.identifier.trim()]);
  const ok = user && (await bcrypt.compare(d.password, user.password_hash));
  if (!ok) {
    const now = Date.now();
    const r = !rec || now - rec.first > WINDOW_MS ? { count: 0, first: now } : rec;
    r.count += 1;
    attempts.set(key, r);
    throw new ApiError(401, 'Email/NIM atau kata sandi salah.');
  }
  attempts.delete(key);
  if (user.status_verifikasi === 'pending')
    throw new ApiError(403, 'Akun Anda masih menunggu verifikasi admin (maksimal 1×24 jam kerja).');
  if (user.status_verifikasi === 'rejected')
    throw new ApiError(403, 'Pendaftaran akun ditolak. Hubungi rewali@walisongo.ac.id untuk bantuan.');
  if (user.status_akun === 'dibekukan') throw new ApiError(403, 'Akun Anda dibekukan sementara karena laporan pelanggaran. Hubungi admin.');
  if (user.status_akun === 'diblokir') throw new ApiError(403, 'Akun Anda diblokir permanen.');
  return user;
}

export const homePathFor = (role) => (role === 'admin' ? '/admin' : role === 'mitra' ? '/admin/daur-ulang' : '/');
