import Link from 'next/link';
import { Leaf, ShieldCheck, BookOpen, Recycle, KeyRound, Video } from 'lucide-react';
import RegisterForm from '@/components/RegisterForm';

export const metadata = { title: 'Registrasi Civitas — ReWali' };

export default function RegisterPage() {
  return (
    <div className="grid w-full max-w-6xl overflow-hidden rounded-[28px] bg-white shadow-pop lg:grid-cols-[0.8fr_1.2fr]">
      <section className="hidden bg-gradient-to-br from-maroon-700 via-maroon-700 to-maroon-900 p-9 text-white lg:flex lg:flex-col">
        <span className="chip w-fit border border-white/25 bg-white/10 text-white"><Leaf className="h-3 w-3" /> KAMPUS SIRKULAR HIJAU</span>
        <h1 className="mt-6 text-4xl font-extrabold leading-tight">Selamat Datang di <span className="text-orange-400">ReWali!</span></h1>
        <p className="mt-4 text-sm leading-relaxed text-white/85">Wadah sirkular civitas akademika UIN Walisongo untuk jual beli preloved kuliah, barter buku referensi, dan setor limbah terpilah kampus.</p>
        <div className="mt-auto space-y-3 pb-8 pt-10">
          {[[ShieldCheck, '100% Civitas Terverifikasi', 'Ekosistem Bebas Penipuan', 'Hanya mahasiswa, dosen, dan staf resmi UIN.'], [BookOpen, null, 'Diktat, Buku & Modul Kuliah', 'Akses ribuan materi kuliah bekas layak pakai tanpa biaya perantara.'], [Recycle, null, 'Nol Sampah Kampus', 'Kumpulkan poin ecogreen dari penukaran sampah anorganik.']].map(([I, tag, t, d]) => (
            <div key={t} className="flex gap-3 rounded-2xl border border-white/15 bg-white/10 p-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/15"><I className="h-5 w-5" /></span>
              <div>{tag && <p className="text-xs font-bold text-yellow-300">{tag}</p>}<p className="text-sm font-bold">{t}</p><p className="text-xs text-white/75">{d}</p></div></div>
          ))}
        </div>
        <div className="flex gap-6 border-t border-white/10 pt-4 text-xs font-semibold text-yellow-200"><span className="flex items-center gap-1.5"><KeyRound className="h-4 w-4" /> 100% SSO Civitas Kampus</span><span className="flex items-center gap-1.5"><Video className="h-4 w-4" /> 4 Titik COD Aman</span></div>
      </section>
      <section className="p-8 sm:p-10">
        <div className="flex items-start justify-between gap-4">
          <div><p className="flex items-center gap-1.5 text-xs font-bold text-maroon-700"><span className="h-2 w-2 rounded-full bg-maroon-600" /> PUSAT SIRKULAR KAMPUS</p>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight">REGISTRASI CIVITAS</h2>
            <p className="mt-1 text-sm text-ink-soft">Daftar menggunakan Akun Resmi SSO Walisongo atau Email Kampus (@walisongo.ac.id)</p></div>
          <img src="/logo.png" alt="ReWali" className="hidden h-9 w-auto sm:block" />
        </div>
        <hr className="my-5 border-surface-line" />
        <RegisterForm />
        <p className="mt-6 border-t border-surface-line pt-4 text-center text-sm text-ink-soft">Sudah punya akun? <Link href="/masuk" className="font-bold text-maroon-700">Masuk Sekarang</Link></p>
      </section>
    </div>
  );
}
