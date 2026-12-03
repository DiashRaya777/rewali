import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight, ShieldCheck, IdCard, Recycle, Percent, HandHeart, Gift } from 'lucide-react';
import { getHomeData } from '@/lib/queries';
import { getCurrentUser } from '@/lib/auth';
import ProductCard from '@/components/ProductCard';
import CategoryIcon from '@/components/CategoryIcon';

const FEATURES = [
  [ShieldCheck, '4 Titik Resmi COD Kampus', 'Gazebo FST, Perpus Pusat, Kantin Utama Kampus 2, dan Pos Satpam Rektorat yang aman, ramai, dan dipantau CCTV.'],
  [IdCard, 'Terintegrasi SSO Kampus', 'Penjual dan pembeli diverifikasi via NIM/NIP UIN Walisongo. Nol akun anonim dan reputasi transaksi transparan.'],
  [Recycle, 'Tukar Sampah Jadi Poin', 'Setor skripsi bekas, kardus paket, & botol ke Drop Point GSG. Raih Eco-Point untuk voucher belanja di ReWali.'],
  [Percent, '0% Biaya Admin', '100% uang transaksi dinikmati mahasiswa tanpa potongan sepeser pun. Murni sirkulasi tolong-menolong civitas.'],
];

export default async function Beranda() {
  const user = await getCurrentUser();
  if (user.role === 'admin') redirect('/admin');
  if (user.role === 'mitra') redirect('/admin/daur-ulang');
  const d = await getHomeData();
  const stat = (n) => Number(n).toLocaleString('id-ID');
  return (
    <main className="mx-auto max-w-7xl space-y-12 px-5 py-6">
      <section className="grid gap-6 overflow-hidden rounded-[28px] bg-gradient-to-br from-maroon-600 via-maroon-700 to-maroon-900 p-8 text-white shadow-card md:grid-cols-2 md:p-12">
        <div className="flex flex-col justify-center">
          <span className="chip w-fit border border-white/20 bg-white/10 text-[10px] tracking-wide text-white">SPESIAL AWAL SEMESTER • DISKON MAHASISWA HINGGA 40% & HIBAH RP 0</span>
          <h1 className="mt-5 text-3xl font-extrabold leading-tight md:text-4xl">HEMAT. BERSIH.<br />KAMPUS SIRKULAR.</h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/85">Sirkulasikan buku kuliah, almamater, lab coat, gawai, dan perlengkapan kos berkualitas dari sesama mahasiswa UIN Walisongo Semarang. Transaksi langsung aman di titik temu resmi kampus.</p>
          <Link href="/etalase" className="mt-6 inline-flex w-fit items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-maroon-700 shadow-pop hover:bg-maroon-50">Jelajahi Preloved <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="flex flex-col justify-center gap-3">
          <div className="rounded-2xl bg-white p-6 text-center shadow-pop"><img src="/logo.png" alt="ReWali" className="mx-auto h-16 w-auto" /><p className="mt-2 text-xs font-medium text-ink-soft">Platform Sirkular Resmi UIN Walisongo Semarang</p></div>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[[stat(d.stats.civitas), 'CIVITAS AKTIF'], [stat(d.stats.barang), 'ITEM TERSIRKULASI'], [stat(Math.round(d.stats.kg)), 'KG SAMPAH DIDAUR ULANG']].map(([v, l]) => (
              <div key={l} className="rounded-xl bg-white/10 px-2 py-3"><p className="text-xl font-extrabold">{v}</p><p className="text-[9px] font-semibold tracking-wide text-white/75">{l}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-extrabold text-maroon-700">Kategori Sirkular Kampus</h2>
        <p className="text-sm text-ink-soft">Pilih kategori untuk menemukan kebutuhan kuliah ramah kantong</p>
        <div className="mt-5 flex gap-4 overflow-x-auto pb-2">
          {[{ href: '/etalase', n: 'Semua', i: 'all', on: true }, ...d.kat.map((k) => ({ href: `/etalase?kategori=${k.id_kategori}`, n: k.nama_kategori.split(' & ')[0], i: k.ikon, c: k.jumlah })),
            { href: '/daur-ulang', n: 'Bank Sampah', i: 'recycle' }, { href: '/etalase?jenis=donasi', n: 'Hibah Rp 0', i: 'gift', hot: true }].map((c) => (
            <Link key={c.n} href={c.href} className="group flex w-20 shrink-0 flex-col items-center gap-2 text-center">
              <span className={`grid h-14 w-14 place-items-center rounded-full ${c.on ? 'bg-maroon-700 text-white' : c.hot ? 'bg-maroon-100 text-maroon-700' : 'bg-white text-ink-soft shadow-card group-hover:bg-maroon-50'}`}><CategoryIcon name={c.i} /></span>
              <span className={`text-[11px] font-semibold leading-tight ${c.on || c.hot ? 'text-maroon-700' : 'text-ink-soft'}`}>{c.n}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <p className="text-[11px] font-bold tracking-wide text-maroon-600">PALING DICARI CIVITAS KAMPUS</p>
        <div className="flex items-end justify-between"><div><h2 className="text-xl font-extrabold">Katalog Produk Unggulan</h2><p className="text-sm text-ink-soft">Kondisi diverifikasi langsung dengan foto asli oleh mahasiswa Walisongo.</p></div>
          <Link href="/etalase" className="text-sm font-bold text-maroon-700">Lihat semua &gt;</Link></div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{d.unggulan.map((it) => <ProductCard key={it.id_item} item={it} meId={user.id_user} />)}</div>
      </section>

      <section className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-surface-tint p-8 md:flex-row md:items-center">
        <div><span className="chip bg-maroon-100 text-maroon-700"><HandHeart className="h-3 w-3" /> PROGRAM SOLIDARITAS WALISONGO</span>
          <h3 className="mt-3 text-xl font-extrabold">Ambil Barang Gratis Rp 0</h3>
          <p className="mt-1 max-w-xl text-sm text-ink-soft">Peralatan tulis, jas lab, hanger kos, hingga buku referensi yang disumbangkan oleh para alumni dan wisudawan untuk kelancaran studi sesama civitas.</p>
          <span className="chip mt-3 bg-white text-maroon-700">100% GRATIS (Tanpa Syarat Tersembunyi)</span></div>
        <div className="text-center"><Link href="/etalase?jenis=donasi" className="btn-dark !px-6 !py-3">Lihat Etalase Donasi <ArrowRight className="h-4 w-4" /></Link><p className="mt-2 text-xs text-ink-soft">Tersedia {d.donasi}+ item siap ambil</p></div>
      </section>

      <section>
        <h2 className="text-center text-lg font-extrabold text-maroon-700">Belanja Sirkular Aman & Akuntabel</h2>
        <p className="mx-auto mt-1 max-w-lg text-center text-sm text-ink-soft">Dirancang khusus untuk ekosistem UIN Walisongo agar setiap transaksi bebas penipuan dan ramah lingkungan.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(([I, t, x]) => (<div key={t} className="card p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-maroon-100 text-maroon-600"><I className="h-5 w-5" /></span><h3 className="mt-3 font-bold">{t}</h3><p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{x}</p></div>))}
        </div>
      </section>
    </main>
  );
}
