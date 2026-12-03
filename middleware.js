import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const PUBLIC = ['/masuk', '/daftar'];
const secret = () => {
  if (process.env.NODE_ENV === 'production' && !process.env.AUTH_SECRET && process.env.VERCEL)
    throw new Error('AUTH_SECRET wajib diisi di Environment Variables Vercel.');
  return new TextEncoder().encode(process.env.AUTH_SECRET || 'dev-only-secret-ganti-di-produksi-min-32-karakter');
};

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  const isPublic = PUBLIC.some((p) => pathname === p);
  let payload = null;
  const token = req.cookies.get('rewali_session')?.value;
  if (token) {
    try { payload = (await jwtVerify(token, secret())).payload; } catch { payload = null; }
  }
  if (!payload && !isPublic) {
    const url = req.nextUrl.clone();
    url.pathname = '/masuk';
    url.search = pathname === '/' ? '' : `?next=${encodeURIComponent(pathname + req.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
  if (payload && isPublic) return NextResponse.redirect(new URL('/', req.url));
  if (pathname.startsWith('/admin')) {
    const role = payload?.role;
    const ok = role === 'admin' || (role === 'mitra' && pathname.startsWith('/admin/daur-ulang'));
    if (!ok) return NextResponse.redirect(new URL(role === 'mitra' ? '/admin/daur-ulang' : '/', req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ['/((?!api|_next|seed|logo.png|favicon.ico).*)'] };
