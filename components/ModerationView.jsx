import Link from 'next/link';
import { Clock, Hourglass, CheckCircle2, FileX, Gavel, MapPin, User, Timer, ShieldCheck, Check } from 'lucide-react';
import { ModerationActions } from './AdminBits';
import { StatCard, Badge, Empty } from './ui';
import { rupiah, discountPct, timeAgo, fmtTime, maskNim } from '@/lib/format';

const KEPUTUSAN = { acc: ['ACC Terbit', 'green'], revisi: ['Minta Revisi', 'amber'], tolak: ['Ditolak', 'red'] };

export default function ModerationView({ data, sp, mode }) {
  const { queue, stats, logs, perKategori, donasiN, images } = data;
  const imgs = (id) => images.filter((i) => i.id_item === id).map((i) => i.file_path);
  const qs = (o) => `/admin/${mode === 'home' ? '' : 'moderasi'}?${new URLSearchParams(Object.entries({ ...sp, ...o }).filter(([, v]) => v)).toString()}`;
  const stat = mode === 'home'
    ? [['Menunggu ACC', stats.menunggu, 'Unggahan baru', 'amber', Hourglass], ['Disetujui Hari Ini', stats.acc_hari_ini, 'Tayang di etalase', 'green', CheckCircle2], ['Perlu Revisi', stats.revisi, 'Tiket ditindak', 'red', FileX], ['Rata Waktu ACC', stats.rata_menit, 'SLA < 45 menit', 'blue', Timer, 'Mnt']]
    : [['Antrean Masuk', stats.menunggu, 'Unggahan baru', 'maroon', Clock], ['Disetujui Hari Ini', stats.acc_hari_ini, 'Barang aktif', 'green', CheckCircle2], ['Perlu Revisi', stats.revisi, 'Tiket ditindak', 'red', FileX], ['Integritas Kampus', stats.ditolak, 'Dicegah (ditolak)', 'maroon', ShieldCheck]];
  return (
    <>
      {mode === 'home' ? (
        <section className="grid gap-6 rounded-3xl bg-gradient-to-br from-maroon-100 to-maroon-50 p-8 lg:grid-cols-[1fr_1.4fr]">
          <div><h1 className="text-3xl font-extrabold leading-tight">Pusat Verifikasi & Kurasi Barang Preloved</h1><p className="mt-3 text-sm text-ink-soft">Tinjau kelayakan foto asli, kewajaran harga mahasiswa, serta kepatuhan barang terhadap kode etik kampus sebelum dipublikasikan ke etalase utama ReWali.</p></div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{stat.map(([l, v, h, t, I, u]) => <StatCard key={l} label={l} value={v} hint={h} tone={t} unit={u} />)}</div>
        </section>
      ) : (<>
        <header className="flex flex-wrap items-start justify-between gap-4"><div><p className="flex items-center gap-1.5 text-xs font-bold text-maroon-600"><CheckCircle2 className="h-4 w-4" /> SISTEM KURASI SIRKULAR TERPADU • KAMPUS HIJAU WALISONGO</p><h1 className="mt-1 text-3xl font-extrabold text-maroon-700">Moderasi & Kurasi Barang Kampus</h1><p className="mt-2 max-w-xl text-sm text-ink-soft">Pusat persetujuan (ACC/Reject) barang unggahan civitas, inspeksi keaslian foto, kewajaran harga mahasiswa, dan pencegahan pelanggaran etika akademik.</p></div></header>
        <div className="flex items-start gap-3 rounded-2xl bg-surface-tint p-4 text-sm"><Gavel className="mt-0.5 h-5 w-5 shrink-0 text-maroon-600" /><div><p className="font-bold">Protokol Nol-Pelanggaran Skripsi & Tugas Akhir</p><p className="text-ink-soft">Dilarang meloloskan berkas skripsi, jasa joki laporan KKN/PPL, dan perangkat berlabel inventaris lab universitas tanpa surat hibah resmi dekanat.</p></div></div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{stat.map(([l, v, h, t, I, u]) => <StatCard key={l} label={l} value={v} hint={h} tone={t} icon={I} unit={u} />)}</div>
      </>)}

      <section className="card p-4"><div className="flex flex-wrap items-center gap-2">
        <Link href={qs({ kategori: undefined, donasi: undefined })} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${!sp.kategori && !sp.donasi ? 'bg-maroon-700 text-white' : 'border border-surface-line text-ink-soft'}`}>Semua Menunggu ACC ({stats.menunggu})</Link>
        {perKategori.filter((k) => k.n > 0).map((k) => <Link key={k.id_kategori} href={qs({ kategori: String(k.id_kategori), donasi: undefined })} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${Number(sp.kategori) === k.id_kategori ? 'bg-maroon-700 text-white' : 'border border-surface-line text-ink-soft'}`}>{k.nama_kategori.split(' & ')[0]} ({k.n})</Link>)}
        <Link href={qs({ donasi: '1', kategori: undefined })} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${sp.donasi ? 'bg-eco-600 text-white' : 'bg-eco-50 text-eco-700'}`}>Donasi Bebas Rp 0 ({donasiN})</Link>
        <form className="ml-auto flex gap-2"><input name="q" defaultValue={sp.q || ''} placeholder="Cari tiket / nama mahasiswa..." className="input !w-56 !py-2" /><button className="btn-ghost btn-sm">Cari</button></form></div></section>

      <section><div className="mb-3 flex items-center gap-3"><h2 className="text-lg font-extrabold">Antrean Barang Menunggu Persetujuan</h2><Badge tone="red">{stats.menunggu} Tiket Siap Ditinjau</Badge></div>
        {queue.length === 0 ? <Empty icon={CheckCircle2} title="Antrean kosong">Semua unggahan sudah dikurasi. Kerja bagus!</Empty> : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{queue.map((it) => { const donasi = it.jenis_penawaran === 'donasi'; const hemat = discountPct(it.harga, it.harga_asli); return (
            <article key={it.id_item} className="card flex flex-col overflow-hidden"><div className="relative aspect-[4/3] bg-surface-tint">{it.foto && <img src={it.foto} alt={it.judul} className="h-full w-full object-cover" />}
              <span className="absolute left-2 top-2 flex flex-col gap-1"><Badge tone="amber">Menunggu ACC</Badge><Badge tone={donasi ? 'green' : 'gray'} className="bg-white/90">{donasi ? 'Hibah Wisuda' : it.nama_kategori.split(' & ')[0]}</Badge></span><span className="absolute bottom-2 right-2 rounded-md bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-white">{it.jumlah_foto} Foto</span></div>
              <div className="flex-1 space-y-2 p-4"><div className="flex justify-between text-[11px]"><b className="text-maroon-700">#TK-{8800 + it.id_item}</b><span className="text-ink-mute">{timeAgo(it.tgl_unggah)}</span></div>
                <h3 className="line-clamp-2 min-h-[2.6rem] text-[15px] font-extrabold leading-snug">{it.judul}</h3>
                <p><span className="text-lg font-extrabold text-maroon-700">{donasi ? 'Donasi Rp 0' : rupiah(it.harga)}</span>{!donasi && it.harga_asli > it.harga && <span className="ml-2 text-xs text-ink-mute line-through">{rupiah(it.harga_asli)}</span>}{hemat > 0 && <Badge tone="green" className="ml-2">Hemat {hemat}%</Badge>}{donasi && <Badge tone="green" className="ml-2">Gratis Maba</Badge>}</p>
                {mode === 'moderasi' && <ul className="space-y-1 text-[11px] text-ink-soft"><li className="flex gap-1.5"><Check className="h-3.5 w-3.5 text-eco-600" /> Foto asli ({it.jumlah_foto}) dan deskripsi {it.deskripsi.length} karakter</li><li className="flex gap-1.5"><Check className="h-3.5 w-3.5 text-eco-600" /> Harga {donasi ? 'Rp 0 (donasi)' : discountPct(it.harga, it.harga_asli) > 80 ? 'perlu dicek kewajarannya' : 'wajar terhadap harga baru'}</li></ul>}
                <div className="border-t border-surface-line pt-2 text-xs text-ink-soft"><p className="flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> {it.penjual_nama} (NIM {it.penjual_nim})</p><p className="ml-5 text-[11px]">{it.penjual_fakultas} • {it.penjual_prodi || '-'}</p><p className="flex items-center gap-1.5 font-semibold text-maroon-600"><MapPin className="h-3.5 w-3.5" /> {it.titik_nama}</p></div></div>
              <ModerationActions id={it.id_item} /></article>); })}</div>)}
      </section>

      <section className="card p-5"><div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-lg font-extrabold">Log Transparansi Keputusan Kurasi Terkini</h2><p className="text-xs text-ink-soft">Riwayat persetujuan tiket moderasi civitas kampus UIN Walisongo Semarang.</p></div></div>
        <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead><tr className="bg-maroon-50 text-[11px] font-bold uppercase text-ink-soft"><th className="p-3">Waktu & Tiket</th><th className="p-3">Nama Barang</th><th className="p-3">Pengunggah (Civitas)</th><th className="p-3">Tipe & Nilai</th><th className="p-3">Keputusan</th><th className="p-3">Catatan / Alasan</th></tr></thead><tbody>
          {logs.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-ink-soft">Belum ada keputusan.</td></tr>}
          {logs.map((l) => { const [kl, kt] = KEPUTUSAN[l.keputusan]; return (<tr key={l.id_log} className="border-t border-surface-line align-top"><td className="p-3"><b>{fmtTime(l.waktu)} WIB</b><br /><span className="text-xs text-ink-mute">#TK-{8800 + l.id_item}</span></td><td className="p-3 font-semibold">{l.judul}</td><td className="p-3">{l.pengunggah}<br /><span className="text-xs text-ink-mute">{l.nim_nip} • {l.fakultas}</span></td><td className="p-3 font-bold">{l.jenis_penawaran === 'donasi' ? <Badge tone="green">Donasi Rp 0</Badge> : rupiah(l.harga)}</td><td className="p-3"><Badge tone={kt}>{kl}</Badge></td><td className={`p-3 text-xs ${l.keputusan === 'tolak' ? 'font-semibold text-maroon-700' : 'text-ink-soft'}`}>{l.catatan}</td></tr>); })}</tbody></table></div></section>
    </>
  );
}
