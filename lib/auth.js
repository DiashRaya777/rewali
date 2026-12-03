import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { queryOne } from './db';
import { ApiError } from './api';

const COOKIE = 'rewali_session';
const secret = () => {
  if (process.env.NODE_ENV === 'production' && !process.env.AUTH_SECRET && process.env.VERCEL)
    throw new Error('AUTH_SECRET wajib diisi di Environment Variables Vercel.');
  return new TextEncoder().encode(process.env.AUTH_SECRET || 'dev-only-secret-ganti-di-produksi-min-32-karakter');
};

export async function createSession(user, remember = false) {
  const maxAge = remember ? 60 * 60 * 24 * 30 : 60 * 60 * 24 * 2;
  const token = await new SignJWT({ uid: user.id_user, role: user.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${maxAge}s`)
    .sign(secret());
  cookies().set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  });
}

export function destroySession() {
  cookies().set(COOKIE, '', { path: '/', maxAge: 0 });
}

export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload;
  } catch {
    return null;
  }
}

/** Pengguna yang sedang login (dibaca ulang dari DB agar status akun selalu terbaru). */
export async function getCurrentUser() {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  const payload = await verifyToken(token);
  if (!payload) return null;
  const user = await queryOne(
    `select id_user, nama, email, nim_nip, no_whatsapp, fakultas, prodi, angkatan, bio, role,
            status_verifikasi, status_akun, pref_notif, tgl_daftar
       from users where id_user = $1`,
    [payload.uid]
  );
  if (!user || user.status_verifikasi !== 'verified' || user.status_akun !== 'aktif') return null;
  return user;
}

/** Untuk route handler: lempar ApiError jika belum login / role tidak sesuai. */
export async function requireUser(roles) {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, 'Sesi berakhir. Silakan masuk kembali.');
  if (roles && !roles.includes(user.role)) throw new ApiError(403, 'Anda tidak memiliki hak akses untuk tindakan ini.');
  return user;
}

export const SESSION_COOKIE = COOKIE;
