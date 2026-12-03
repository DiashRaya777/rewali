import Link from 'next/link';
import { MapPin, Clock, ArrowRight, MessageSquare, HandHeart, Gift } from 'lucide-react';
import { rupiah, timeAgo, discountPct, maskNim } from '@/lib/format';
import { Stars, Verified, Avatar } from './ui';
import { KONDISI } from '@/lib/constants';

export default function ProductCard({ item, meId }) {
  const donasi = item.jenis_penawaran === 'donasi';
  const hemat = discountPct(item.harga, item.harga_asli);
  const own = meId === item.id_user;
  return (
    <article className="card flex flex-col overflow-hidden">
      <Link href={`/barang/${item.id_item}`} className="relative block aspect-[4/3] overflow-hidden bg-surface-tint">
        {item.foto ? <img src={item.foto} alt={item.judul} className="h-full w-full object-cover transition hover:scale-[1.03]" loading="lazy" /> : <div className="grid h-full place-items-center text-ink-mute">Tanpa foto</div>}
        <span className="absolute left-3 top-3 flex flex-col items-start gap-1">
          <span className={`chip ${donasi ? 'bg-maroon-700 text-white' : 'bg-maroon-700 text-white'}`}>{donasi ? <><Gift className="h-3 w-3" /> HIBAH Rp 0</> : 'PRELOVED'}</span>
          {hemat > 0 && <span className="chip bg-maroon-100 text-maroon-700">Hemat {hemat}%</span>}
          {donasi && <span className="chip bg-white/90 text-ink-soft">{KONDISI[item.kondisi]?.label}</span>}
        </span>
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-[11px] font-semibold text-maroon-700"><Clock className="h-3 w-3" />{timeAgo(item.tgl_unggah)}</span>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between text-[11px] font-semibold text-maroon-600">
          <span>{item.nama_kategori}</span>
          {item.jumlah_ulasan > 0 && <span className="inline-flex items-center gap-1 text-ink-soft"><Stars value={1} size={12} /> {Number(item.rating).toFixed(1)}</span>}
        </div>
        <Link href={`/barang/${item.id_item}`} className="mt-1 line-clamp-2 text-[15px] font-bold leading-snug hover:text-maroon-700">{item.judul}</Link>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-lg font-extrabold text-maroon-700">{donasi ? 'Rp 0' : rupiah(item.harga)}</span>
          {donasi && <span className="chip bg-maroon-100 text-maroon-700">Gratis Hibah</span>}
          {!donasi && item.harga_asli > item.harga && <span className="text-xs text-ink-mute line-through">{rupiah(item.harga_asli)}</span>}
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-soft"><MapPin className="h-3.5 w-3.5 text-maroon-500" />{item.titik_nama || 'Titik temu resmi kampus'}</p>
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-surface-tint px-2.5 py-2">
          <Avatar name={item.penjual_nama} size="sm" tone="soft" />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-xs font-bold">{item.penjual_nama} <span className="font-medium text-ink-mute">({item.penjual_fakultas || '-'})</span></p>
            <p className="text-[10px] text-ink-mute">NIM {maskNim(item.penjual_nim)} • Terverifikasi</p>
          </div>
          <Verified />
        </div>
        <div className="mt-3 flex gap-2">
          {own ? (
            <Link href="/profil" className="btn-ghost flex-1 !py-2 text-xs">Barang Anda</Link>
          ) : (
            <Link href={`/chat?item=${item.id_item}&with=${item.id_user}`} className="btn-soft flex-1 !py-2 text-xs">
              {donasi ? <><HandHeart className="h-4 w-4" /> Ajukan Hibah</> : <><MessageSquare className="h-4 w-4" /> Chat Nego</>}
            </Link>
          )}
          <Link href={`/barang/${item.id_item}`} className="btn-dark !px-3 !py-2" aria-label="Lihat detail"><ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    </article>
  );
}
