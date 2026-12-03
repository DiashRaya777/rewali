import Link from 'next/link';
import { BookOpen, ShoppingBag, ShieldCheck, ShieldHalf } from 'lucide-react';
import LoginForm from '@/components/LoginForm';

export const metadata = { title: 'Masuk — ReWali' };

export default function LoginPage({ searchParams }) {
  return (
    <div className="grid w-full max-w-6xl overflow-hidden rounded-[28px] bg-white shadow-pop lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-maroon-600 via-maroon-700 to-maroon-900 p-10 text-white lg:flex lg:flex-col">
        <h1 className="text-5xl font-extrabold leading-[1.1]">Selamat Datang di <span className="text-orange-400">ReWali!</span></h1>
        <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/85">Pusat sirkulasi barang preloved, diktat kuliah, perlengkapan almamater, dan gerakan daur ulang resmi bagi civitas akademika UIN Walisongo Semarang.</p>
        <div className="relative mx-auto my-12 grid h-72 w-full max-w-md place-items-center">
          <div className="absolute left-0 top-6 w-40 -rotate-6 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur"><BookOpen className="mb-6 h-6 w-6 text-orange-300" /><p className="text-xs font-extrabold">DIKTAT & MODUL</p><p className="text-[11px] text-white/80">Hemat s/d 70%</p></div>
          <div className="grid h-52 w-52 place-items-center rounded-full border-[6px] border-orange-500 bg-maroon-800/80 text-center shadow-pop"><div><ShoppingBag className="mx-auto mb-2 h-8 w-8 text-yellow-300" /><p className="text-sm font-extrabold text-yellow-200">REWALI PRELOVED</p><p className="px-6 text-[11px] text-white/80">Aman & Terjamin COD Kampus</p></div></div>
          <div className="absolute bottom-4 right-0 w-40 rotate-6 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur"><ShieldCheck className="mb-5 h-6 w-6 text-emerald-300" /><p className="text-xs font-extrabold">JAS ALMAMATER</p><p className="text-[11px] text-white/80">Jual & beli yang terjamin</p></div>
        </div>
        <div className="mt-auto grid grid-cols-3 gap-3 border-t border-white/10 pt-6 text-center">
          {[['100% SSO', 'Civitas Kampus'], ['4 Titik COD', 'Aman di Pos Satpam'], ['Nol Sampah', 'Gaya Hidup Hijau']].map(([a, b]) => (
            <div key={a} className="rounded-xl bg-black/20 px-2 py-3"><p className="text-sm font-extrabold">{a}</p><p className="text-[10px] text-white/70">{b}</p></div>
          ))}
        </div>
      </section>
      <section className="p-8 sm:p-12">
        <img src="/logo.png" alt="ReWali" className="mb-10 h-10 w-auto" />
        <h2 className="text-3xl font-extrabold tracking-tight">SELAMAT DATANG KEMBALI!</h2>
        <p className="mt-2 text-sm text-ink-soft">Masuk menggunakan Akun Resmi SSO Walisongo atau Email Kampus (<b className="text-maroon-600">@walisongo.ac.id</b>).</p>
        <LoginForm next={searchParams?.next} />
        <p className="mt-6 text-center text-sm text-ink-soft">Belum punya akun? <Link href="/daftar" className="font-bold text-maroon-700 underline">Daftar Civitas Baru</Link></p>
        <p className="mt-6 flex items-start gap-2 border-t border-surface-line pt-4 text-xs text-ink-mute"><ShieldHalf className="mt-0.5 h-4 w-4 shrink-0 text-eco-600" /> Hanya mahasiswa, dosen, dan staf aktif UIN Walisongo yang dapat bertransaksi demi keamanan COD kampus.</p>
      </section>
    </div>
  );
}
