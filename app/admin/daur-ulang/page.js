import Link from 'next/link';
import { ClipboardList, Scale, Award, MapPin, Recycle } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { getAdminRecycle } from '@/lib/queries';
import AdminShell from '@/components/AdminShell';
import { RecycleActions } from '@/components/AdminBits';
import { StatCard, Badge, Empty } from '@/components/ui';
import { RECYCLE_TYPES, RECYCLE_STATUS } from '@/lib/constants';
import { timeAgo } from '@/lib/format';

const COLORS = { kertas: '#9b1c1c', kardus: '#b45309', plastik_pet: '#e11d48', ewaste: '#57534e' };

export default async function AdminDaur({ searchParams }) {
  const user = await getCurrentUser();
  const st = searchParams.status || 'semua';
  const { list, counts, stats, comp, points } = await getAdminRecycle(user, st);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const kgTotal = comp.reduce((a, c) => a + c.kg, 0);
  let acc = 0;
  const stops = comp.map((c) => { const from = acc; acc += kgTotal ? (c.kg / kgTotal) * 100 : 0; return `${COLORS[c.jenis_limbah]} ${from}% ${acc}%`; });
  const tabs = [['semua', `Semua (${total})`], ['diajukan', `Diajukan (${counts.diajukan || 0})`], ['diterima', `Diterima Drop Point (${counts.diterima || 0})`], ['diproses', `Diproses / Timbang (${counts.diproses || 0})`], ['selesai', `Selesai (${counts.selesai || 0})`], ['ditolak', `Ditolak (${counts.ditolak || 0})`]];
  return (
    <AdminShell user={user} active="daur">
      <header><p className="chip bg-maroon-100 text-maroon-700">GREEN CAMPUS INITIATIVE • UIN WALISONGO SEMARANG</p><h1 className="mt-2 text-3xl font-extrabold text-maroon-700">Manajemen Pengajuan Daur Ulang & Eco-Points</h1><p className="mt-2 max-w-2xl text-sm text-ink-soft">Kelola alur pengumpulan sampah/limbah anorganik terpilah, penimbangan barang daur ulang, validasi poin hijau (Eco-Points), dan koordinasi mitra daur ulang kampus.</p></header>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Antrean" value={stats.antrean} hint={`Aktif dari ${stats.pengaju_aktif} pengaju`} icon={ClipboardList} />
        <StatCard label="Limbah Terkumpul" value={Number(stats.kg_bulan).toLocaleString('id-ID')} unit="Kg" hint="Bulan ini (semua drop point)" icon={Scale} />
        <StatCard label="Poin Hijau Disalurkan" value={Number(stats.poin).toLocaleString('id-ID')} unit="Pts" hint="Kredit kantin & koperasi" icon={Award} tone="amber" />
        <StatCard label="Mitra Drop Point" value={points.length} unit="Lokasi" hint="Titik aktif" icon={MapPin} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">{tabs.map(([k, l]) => <Link key={k} href={`/admin/daur-ulang?status=${k}`} className={`rounded-full px-4 py-2 text-sm font-semibold ${st === k ? 'bg-maroon-700 text-white' : 'bg-white text-ink-soft shadow-card'}`}>{l}</Link>)}</div>
          {list.length === 0 ? <Empty icon={Recycle} title="Tidak ada pengajuan">Pengajuan daur ulang dari civitas akan muncul di sini.</Empty> : list.map((s) => { const t = RECYCLE_TYPES[s.jenis_limbah]; const rs = RECYCLE_STATUS[s.status]; return (
            <article key={s.id_setor} className="card p-5"><div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><b className="text-sm">#{s.kode_setor}</b><Badge tone={rs.tone}>{rs.label}</Badge></div><span className="text-xs text-ink-mute">{timeAgo(s.tgl_setor)}</span></div>
              <div className="mt-3 flex gap-4"><div className="h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-surface-tint">{s.foto ? <img src={s.foto} alt="Foto limbah" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-xs text-ink-mute">Tanpa foto</div>}</div>
                <div className="min-w-0 flex-1"><h3 className="text-lg font-extrabold">{s.berat_aktual || s.estimasi_berat} {t.unit === 'kg' ? 'Kg' : 'Unit'} {t.label}</h3>{s.catatan && <p className="text-sm text-ink-soft">{s.catatan}</p>}
                  <dl className="mt-3 grid gap-2 rounded-xl bg-surface-tint p-3 text-xs sm:grid-cols-3"><div><dt className="font-bold uppercase text-ink-mute">Pengaju</dt><dd className="font-semibold">{s.pengaju}<br />{s.pengaju_fakultas}</dd></div><div><dt className="font-bold uppercase text-ink-mute">Drop Point</dt><dd className="font-semibold">{s.nama_titik}</dd></div><div><dt className="font-bold uppercase text-ink-mute">Estimasi Eco-Points</dt><dd className="font-extrabold text-maroon-700">+{(s.status === 'selesai' ? s.eco_poin : Math.round((s.berat_aktual || s.estimasi_berat) * t.rate)).toLocaleString('id-ID')} Poin<br /><span className="font-medium text-ink-soft">{t.pts}</span></dd></div></dl>
                  {s.status === 'ditolak' && <p className="mt-2 text-xs font-semibold text-maroon-700">Ditolak: {s.alasan_tolak}</p>}</div></div>
              {['diajukan', 'diterima', 'diproses'].includes(s.status) && <div className="mt-4"><RecycleActions s={{ id_setor: s.id_setor, status: s.status, berat_aktual: s.berat_aktual }} unit={t.unit} /></div>}</article>); })}
        </div>
        <aside className="space-y-5 self-start">
          <section className="card p-5"><h2 className="font-extrabold">Komposisi Jenis Limbah</h2>
            {kgTotal === 0 ? <p className="mt-3 text-sm text-ink-soft">Belum ada data penimbangan.</p> : (<div className="mt-4 flex items-center gap-4"><div className="relative h-32 w-32 shrink-0 rounded-full" style={{ background: `conic-gradient(${stops.join(',')})` }} role="img" aria-label="Diagram komposisi limbah"><div className="absolute inset-4 grid place-items-center rounded-full bg-white text-center"><div><p className="text-xl font-extrabold">{Math.round(kgTotal)}</p><p className="text-[10px] text-ink-mute">Kg Netto</p></div></div></div>
              <ul className="space-y-1.5 text-xs">{comp.map((c) => <li key={c.jenis_limbah} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: COLORS[c.jenis_limbah] }} /><span>{RECYCLE_TYPES[c.jenis_limbah].label.split(' ')[0]} <b>{Math.round((c.kg / kgTotal) * 100)}%</b> ({c.kg.toFixed(1)} Kg)</span></li>)}</ul></div>)}</section>
          <section className="card p-5"><h2 className="font-extrabold">Kapasitas Drop Point</h2><ul className="mt-3 space-y-4">{points.map((p) => { const pct = Math.min(100, Math.round((p.terisi_kg / p.kapasitas_kg) * 100)); return (<li key={p.id_titik} className="text-sm"><div className="flex justify-between gap-2"><b className="text-xs">{p.nama_titik}</b><b className={pct >= 80 ? 'text-maroon-700' : ''}>{pct}% Penuh</b></div><div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-line"><div className="h-full rounded-full bg-maroon-600" style={{ width: `${pct}%` }} /></div><p className="mt-1 flex justify-between text-[11px] text-ink-soft"><span>Terkumpul: {p.terisi_kg}/{p.kapasitas_kg} Kg</span>{pct >= 80 ? <b className="text-maroon-700">Perlu Dijadwalkan Angkut</b> : <span>Ruang Tersedia: {(p.kapasitas_kg - p.terisi_kg).toFixed(1)} Kg</span>}</p></li>); })}</ul></section>
        </aside>
      </div>
    </AdminShell>
  );
}
