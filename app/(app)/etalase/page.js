import Link from 'next/link';
import { Search, SlidersHorizontal, Recycle, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { listItems, getCategories, getMeetingPoints } from '@/lib/queries';
import { query } from '@/lib/db';
import ProductCard from '@/components/ProductCard';
import CategoryIcon from '@/components/CategoryIcon';
import { Empty } from '@/components/ui';
import { PriceRange, SortSelect } from '@/components/FilterBits';
import { KONDISI } from '@/lib/constants';

export const metadata = { title: 'Etalase — ReWali' };

export default async function Etalase({ searchParams: sp }) {
  const user = await getCurrentUser();
  const kategori = [].concat(sp.kategori || []).map(Number).filter(Boolean);
  const page = Math.max(1, Number(sp.page) || 1);
  const filters = { q: sp.q?.trim(), jenis: sp.jenis, kategori, kondisi: sp.kondisi, maxHarga: sp.maxHarga && Number(sp.maxHarga) < 500000 ? sp.maxHarga : undefined, titik: sp.titik, sort: sp.sort, page };
  const [res, cats, titiks, totalAll] = await Promise.all([
    listItems(filters), getCategories(), getMeetingPoints(),
    query(`select i.id_kategori, count(*) n from items i where status='tersedia' group by 1`),
  ]);
  const count = Object.fromEntries(totalAll.map((r) => [r.id_kategori, r.n]));
  const totalTersedia = totalAll.reduce((a, r) => a + r.n, 0);
  const qs = (over = {}) => {
    const p = new URLSearchParams();
    const m = { ...sp, ...over };
    for (const [k, v] of Object.entries(m)) if (v !== undefined && v !== '') [].concat(v).forEach((x) => p.append(k, x));
    return `/etalase?${p.toString()}`;
  };
  const tabs = [['', `Semua Etalase (${totalTersedia})`], ['jual', 'Preloved Terjangkau'], ['donasi', 'Donasi Gratis (Rp 0)']];

  return (
    <main>
      <section className="bg-gradient-to-r from-maroon-700 via-maroon-600 to-rose-700 px-5 py-10 text-white">
        <div className="mx-auto max-w-7xl">
          <span className="chip border border-white/20 bg-white/10 text-white">Green Campus Economy • UIN Walisongo</span>
          <h1 className="mt-3 text-3xl font-extrabold">Bursa Sirkular Civitas UIN Walisongo</h1>
          <p className="mt-2 max-w-xl text-sm text-white/85">Eksplorasi ribuan perlengkapan kuliah preloved berkualitas, buku ajar, jas almamater, hingga hibah peralatan kos gratis (Rp 0) antar-mahasiswa lintas fakultas.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {tabs.map(([v, l]) => <Link key={l} href={qs({ jenis: v || undefined, page: undefined })} className={`rounded-lg px-4 py-2 text-sm font-semibold ${(sp.jenis || '') === v ? 'bg-white text-maroon-700' : 'bg-white/15 text-white hover:bg-white/25'}`}>{l}</Link>)}
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-5">
        <div className="-mt-0 flex gap-3 overflow-x-auto py-5">
          {[{ n: 'Semua', i: 'all', href: qs({ kategori: undefined, page: undefined }) }, ...cats.slice(0, 6).map((c) => ({ n: c.nama_kategori.split(' & ')[0], i: c.ikon, href: qs({ kategori: String(c.id_kategori), page: undefined }), on: kategori.length === 1 && kategori[0] === c.id_kategori })),
            { n: 'Bank Sampah', i: 'recycle', href: '/daur-ulang' }, { n: 'Hibah Rp 0', i: 'gift', href: qs({ jenis: 'donasi', page: undefined }) }].map((c) => (
            <Link key={c.n} href={c.href} className="flex w-[72px] shrink-0 flex-col items-center gap-1.5 text-center"><span className={`grid h-12 w-12 place-items-center rounded-full ${c.on || (c.i === 'all' && !kategori.length) ? 'bg-maroon-700 text-white' : 'bg-white text-ink-soft shadow-card'}`}><CategoryIcon name={c.i} className="h-5 w-5" /></span><span className="text-[11px] font-semibold text-ink-soft">{c.n}</span></Link>
          ))}
        </div>

        <form method="get" className="grid gap-6 lg:grid-cols-[250px_1fr]">
          {sp.jenis && <input type="hidden" name="jenis" value={sp.jenis} />}
          <aside className="space-y-5 self-start rounded-2xl bg-white p-5 shadow-card lg:sticky lg:top-24">
            <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 font-extrabold text-maroon-700"><SlidersHorizontal className="h-4 w-4" /> Filter Barang</h2><Link href="/etalase" className="text-xs font-bold text-maroon-600">Reset</Link></div>
            <fieldset><legend className="mb-2 text-xs font-bold">Kategori Barang</legend>
              <div className="space-y-2">{cats.map((c) => (
                <label key={c.id_kategori} className="flex items-center gap-2 text-sm text-ink-soft"><input type="checkbox" name="kategori" value={c.id_kategori} defaultChecked={kategori.includes(c.id_kategori)} className="h-4 w-4 accent-maroon-600" /><span className="flex-1">{c.nama_kategori}</span><span className="text-xs text-ink-mute">{count[c.id_kategori] || 0}</span></label>))}</div></fieldset>
            <fieldset><legend className="mb-2 text-xs font-bold">Rentang Harga</legend><PriceRange defaultValue={Number(sp.maxHarga) || 500000} /></fieldset>
            <fieldset><legend className="mb-2 text-xs font-bold">Kondisi Fisik</legend>
              <div className="space-y-1.5 text-sm text-ink-soft">
                <label className="flex items-center gap-2"><input type="radio" name="kondisi" value="" defaultChecked={!sp.kondisi} className="accent-maroon-600" /> Semua Kondisi</label>
                {Object.entries(KONDISI).map(([k, v]) => <label key={k} className="flex items-center gap-2"><input type="radio" name="kondisi" value={k} defaultChecked={sp.kondisi === k} className="accent-maroon-600" /> {v.label}</label>)}
              </div></fieldset>
            <fieldset><legend className="mb-2 flex items-center gap-1 text-xs font-bold"><MapPin className="h-3 w-3 text-maroon-600" /> Titik Temu COD Kampus</legend>
              <select name="titik" defaultValue={sp.titik || ''} className="input"><option value="">Semua titik temu</option>{titiks.map((t) => <option key={t.id_titik_temu} value={t.id_titik_temu}>{t.nama}</option>)}</select></fieldset>
            <button className="btn-primary w-full">Terapkan Filter</button>
            <Link href="/daur-ulang" className="block rounded-2xl bg-maroon-800 p-4 text-white"><p className="flex items-center gap-1.5 text-sm font-bold"><Recycle className="h-4 w-4" /> Daur Ulang ReWali</p><p className="mt-1 text-xs text-white/80">Punya tumpukan kertas laporan atau botol plastik bekas lab? Tukarkan ke Eco-Point di bank sirkular FST.</p></Link>
          </aside>

          <section>
            <div className="card flex flex-wrap items-center gap-3 p-3">
              <label className="relative min-w-[220px] flex-1"><span className="sr-only">Cari</span><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" /><input name="q" defaultValue={sp.q || ''} placeholder="Cari buku, lab, loker, fakultas, atau titik temu COD..." className="input !pl-9" /></label>
              <span className="text-sm text-ink-soft">{res.total} Barang Tersedia</span>
              <SortSelect defaultValue={sp.sort} />
            </div>
            {res.items.length === 0 ? (
              <div className="mt-5"><Empty icon={Search} title="Belum ada barang yang cocok">Coba ubah kata kunci atau reset filter. Anda juga bisa <Link href="/unggah" className="font-bold text-maroon-700">menawarkan barang sendiri</Link>.</Empty></div>
            ) : (
              <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{res.items.map((it) => <ProductCard key={it.id_item} item={it} meId={user.id_user} />)}</div>
            )}
            <div className="card mt-6 flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <span className="text-ink-soft">Menampilkan {res.items.length ? (page - 1) * 9 + 1 : 0} - {(page - 1) * 9 + res.items.length} dari <b>{res.total}</b> total barang sirkular kampus</span>
              <nav className="flex items-center gap-1" aria-label="Halaman">
                <Link aria-disabled={page <= 1} href={qs({ page: Math.max(1, page - 1) })} className={`rounded-lg p-2 ${page <= 1 ? 'pointer-events-none opacity-40' : 'hover:bg-surface-tint'}`}><ChevronLeft className="h-4 w-4" /></Link>
                {Array.from({ length: res.pages }, (_, i) => i + 1).map((n) => <Link key={n} href={qs({ page: n })} className={`grid h-8 w-8 place-items-center rounded-lg font-bold ${n === page ? 'bg-maroon-700 text-white' : 'text-ink-soft hover:bg-surface-tint'}`}>{n}</Link>)}
                <Link aria-disabled={page >= res.pages} href={qs({ page: Math.min(res.pages, page + 1) })} className={`rounded-lg p-2 ${page >= res.pages ? 'pointer-events-none opacity-40' : 'hover:bg-surface-tint'}`}><ChevronRight className="h-4 w-4" /></Link>
              </nav>
            </div>
          </section>
        </form>
      </div>
    </main>
  );
}
