import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Star, ShieldCheck, BadgeCheck, Recycle, Percent, MapPin, Gift } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { getItemDetail } from '@/lib/queries';
import { rupiah, discountPct, fmtDate } from '@/lib/format';
import { KONDISI } from '@/lib/constants';
import { Avatar, Stars, Badge } from '@/components/ui';
import { Gallery, ProductTabs, OrderPanel } from '@/components/ProductBits';
import ProductCard from '@/components/ProductCard';

export async function generateMetadata() { return { title: 'Detail Barang — ReWali' }; }

export default async function BarangPage({ params }) {
  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();
  const user = await getCurrentUser();
  const d = await getItemDetail(id, user);
  if (!d) notFound();
  const { item, images, reviews, titiks, related, myOrder } = d;
  const donasi = item.jenis_penawaran === 'donasi';
  const hemat = discountPct(item.harga, item.harga_asli);
  const kond = KONDISI[item.kondisi];
  const titik = titiks.find((t) => t.id_titik_temu === item.id_titik_temu);

  const tabs = [
    { label: 'DESKRIPSI LENGKAP', content: <p className="whitespace-pre-line">{item.deskripsi}</p> },
    { label: 'INFORMASI KONDISI FISIK', content: (<div className="space-y-2"><p><b className="text-ink">{kond.label}</b> — estimasi kondisi {kond.range}.</p><p>{kond.desc}</p><p>Periksa langsung barang bersama pemilik di titik temu sebelum membayar. Jika tidak sesuai deskripsi, Anda berhak membatalkan transaksi dan melaporkan kendala.</p></div>) },
    { label: `ULASAN MAHASISWA (${item.jumlah_ulasan})`, content: reviews.length ? (<ul className="space-y-3">{reviews.map((r, n) => (<li key={n} className="rounded-xl bg-surface-tint p-3"><div className="flex items-center justify-between"><b className="text-ink">{r.nama}</b><Stars value={r.rating} size={13} /></div>{r.komentar && <p className="mt-1 italic">“{r.komentar}”</p>}<p className="mt-1 text-[11px] text-ink-mute">{fmtDate(r.tgl_ulasan)}</p></li>))}</ul>) : <p>Belum ada ulasan untuk penjual ini.</p> },
    { label: 'PANDUAN COD AMAN KAMPUS', content: (<ol className="list-decimal space-y-1.5 pl-5"><li>Bertemu hanya di titik temu resmi yang ber-CCTV.</li><li>Tunjukkan kode PIN pesanan saat serah terima.</li><li>Bayar tunai setelah barang dicek langsung.</li><li>Jangan transfer uang muka. Laporkan jika diminta pindah lokasi.</li></ol>) },
  ];

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-5 py-6">
      <nav className="text-xs text-ink-soft" aria-label="Breadcrumb"><Link href="/" className="hover:text-maroon-700">Beranda</Link> / <Link href={`/etalase?kategori=${item.id_kategori}`} className="hover:text-maroon-700">{item.nama_kategori}</Link> / <b className="text-ink">{item.judul}</b></nav>
      <section className="card grid gap-8 p-6 lg:grid-cols-[minmax(0,420px)_1fr]">
        <Gallery images={images} title={item.judul} />
        <div>
          <div className="flex flex-wrap items-center gap-2"><Badge tone="red">FAKULTAS {item.fakultas_relevan || 'SEMUA FAKULTAS'}</Badge>{donasi && <Badge tone="maroon"><Gift className="h-3 w-3" /> HIBAH Rp 0</Badge>}{item.status !== 'tersedia' && <Badge tone="gray">{item.status.replace('_', ' ')}</Badge>}</div>
          <h1 className="mt-3 text-2xl font-extrabold leading-snug">{item.judul}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm"><Stars value={item.rating} /><b>{item.rating ? item.rating.toFixed(1) : 'Baru'}</b><span className="text-blue-700">{item.jumlah_ulasan} Ulasan Civitas</span><span className="text-eco-700">{item.terjual} Kali Terjual di ReWali</span></div>
          <div className="mt-4 rounded-2xl bg-surface-tint p-4">
            <div className="flex flex-wrap items-center gap-3"><span className="text-3xl font-extrabold text-maroon-700">{donasi ? 'Rp 0' : rupiah(item.harga)}</span>
              {!donasi && item.harga_asli > item.harga && <span className="text-sm text-ink-mute line-through">{rupiah(item.harga_asli)}</span>}
              {hemat > 0 && <Badge tone="red">Hemat {rupiah(item.harga_asli - item.harga)}</Badge>}{donasi && <Badge tone="red">Gratis Hibah</Badge>}</div>
            <p className="mt-2 text-xs text-ink-soft">Bebas biaya admin transfer (100% dibayarkan tunai saat COD Kampus)</p>
          </div>
          <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-ink-soft">{item.deskripsi}</p>
          <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-surface-line p-4">
            <div className="flex items-center gap-3"><Avatar name={item.penjual_nama} size="lg" tone="soft" />
              <div><p className="flex items-center gap-1.5 font-bold">{item.penjual_nama} <Badge tone="blue">KTM AKTIF</Badge></p><p className="text-xs text-ink-soft">{item.penjual_prodi ? `Mahasiswa ${item.penjual_prodi}` : 'Civitas'} • {item.penjual_fakultas}{item.penjual_angkatan ? ` • Angkatan ${item.penjual_angkatan}` : ''}</p></div></div>
            <BadgeCheck className="h-6 w-6 text-eco-600" />
          </div>
          <div className="mt-4 rounded-2xl border border-gold-100 bg-gold-50 p-4 text-sm">
            <p className="font-bold text-ink">Titik Serah Terima (COD Resmi UIN Walisongo):</p>
            <p className="mt-1 flex items-center gap-1.5 text-ink-soft"><MapPin className="h-4 w-4 text-maroon-600" /> {titik?.nama || 'Dapat dipilih saat memesan'}{titik?.deskripsi ? ` — ${titik.deskripsi}` : ''}</p>
            <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-eco-700"><ShieldCheck className="h-4 w-4" /> Garansi periksa kondisi barang sebelum membayar.</p>
          </div>
          <div className="mt-5"><OrderPanel item={{ id_item: item.id_item, id_user: item.id_user, judul: item.judul, jenis_penawaran: item.jenis_penawaran, harga: item.harga, boleh_nego: item.boleh_nego, id_titik_temu: item.id_titik_temu, status: item.status }} titiks={titiks} meId={user.id_user} myOrder={myOrder} /></div>
          <p className="mt-4 text-xs text-ink-soft">Kategori: <Link href={`/etalase?kategori=${item.id_kategori}`} className="font-bold text-maroon-700">{item.nama_kategori}</Link></p>
        </div>
      </section>
      <ProductTabs tabs={tabs} />
      <section className="grid gap-4 rounded-2xl bg-gradient-to-r from-maroon-50 to-eco-50 p-5 sm:grid-cols-2 lg:grid-cols-4">
        {[[ShieldCheck, '4 Titik Resmi COD', 'Pos Satpam, Perpus, Gazebo FST'], [BadgeCheck, 'SSO Walisongo', 'Akun civitas terverifikasi aman'], [Recycle, 'Tukar Jadi Poin', 'Daur ulang & hibah ramah lingkungan'], [Percent, '0% Biaya Admin', 'Bayar tunai saat bertemu']].map(([I, t, s]) => (
          <div key={t} className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-maroon-600 shadow-card"><I className="h-5 w-5" /></span><div><p className="text-sm font-bold">{t}</p><p className="text-xs text-ink-soft">{s}</p></div></div>))}
      </section>
      {related.length > 0 && (<section><h2 className="text-lg font-extrabold">Rekomendasi Terkait & Mahasiswa Lain Juga Melihat</h2><p className="text-sm text-ink-soft">Koleksi perlengkapan kuliah sirkular hemat di lingkungan Kampus UIN Walisongo.</p>
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((r) => <ProductCard key={r.id_item} item={r} meId={user.id_user} />)}</div></section>)}
    </main>
  );
}
