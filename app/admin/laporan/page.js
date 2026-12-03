import Link from 'next/link';
import { Inbox, Search, CheckCircle2, TrendingUp, Siren, User, MapPin, Receipt, ShieldCheck, Gavel } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { getAdminReports } from '@/lib/queries';
import AdminShell from '@/components/AdminShell';
import { ReportActions } from '@/components/AdminBits';
import { StatCard, Badge, Empty } from '@/components/ui';
import { REPORT_CATEGORIES } from '@/lib/constants';
import { rupiah, fmtDateTime } from '@/lib/format';

export default async function AdminLaporan({ searchParams: sp }) {
  const user = await getCurrentUser();
  const { list, stats, frozen, comp, cnt } = await getAdminReports(sp.status, sp.kategori);
  const totalAktif = Object.values(cnt).reduce((a, b) => a + b, 0);
  const totalAll = comp.reduce((a, c) => a + c.n, 0);
  const PR = { urgent: ['URGENT', 'red'], sedang: ['PRIORITAS SEDANG', 'amber'], rendah: ['PRIORITAS RENDAH', 'gray'] };
  return (
    <AdminShell user={user} active="laporan">
      <header className="card flex flex-wrap items-start justify-between gap-4 p-6"><div><p className="chip bg-maroon-100 text-maroon-700"><ShieldCheck className="h-3 w-3" /> OTORITAS ETIK & INTEGRITAS KAMPUS</p><h1 className="mt-2 text-3xl font-extrabold text-maroon-700">Pusat Laporan & Aduan Transaksi Civitas</h1><p className="mt-2 max-w-2xl text-sm text-ink-soft">Penanganan sengketa janji temu COD, laporan penipuan atau barang tidak sesuai deskripsi, pelanggaran kode etik sirkular, dan komplain pengguna UIN Walisongo.</p></div></header>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Tiket Aktif" value={`${stats.aktif} Kasus`} icon={Inbox} hint="Menunggu respon dewan mediasi" />
        <StatCard label="Proses Investigasi" value={`${stats.investigasi} Kasus`} icon={Search} tone="amber" hint="Sedang ditinjau admin" />
        <StatCard label="Diselesaikan (Bulan Ini)" value={`${stats.selesai_bulan} Kasus`} icon={CheckCircle2} tone="blue" hint="Tindak lanjut tuntas" />
        <StatCard label="Tingkat Penyelesaian" value={`${stats.rate}%`} icon={TrendingUp} tone="red" hint="Target SLA 90%" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2"><Link href="/admin/laporan" className={`rounded-full px-4 py-1.5 text-sm font-semibold ${!sp.kategori && !sp.status ? 'bg-maroon-700 text-white' : 'bg-white shadow-card'}`}>Semua Aduan ({totalAktif})</Link>
            {Object.entries(REPORT_CATEGORIES).map(([k, c]) => <Link key={k} href={`/admin/laporan?kategori=${k}`} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${sp.kategori === k ? 'bg-maroon-700 text-white' : 'bg-white shadow-card'}`}>{c.short} ({cnt[k] || 0})</Link>)}
            <Link href="/admin/laporan?status=selesai" className={`rounded-full px-4 py-1.5 text-sm font-semibold ${sp.status === 'selesai' ? 'bg-eco-600 text-white' : 'bg-eco-50 text-eco-700'}`}>Riwayat Selesai</Link></div>
          {list.length === 0 && <Empty icon={ShieldCheck} title="Tidak ada aduan">Belum ada laporan pada filter ini.</Empty>}
          {list.map((r) => { const [pl, pt] = PR[r.prioritas]; const cat = REPORT_CATEGORIES[r.kategori]; return (
            <article key={r.id_laporan} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex flex-wrap items-center gap-2"><b>#{r.kode_laporan}</b><Badge tone="gray">{cat.short}</Badge><Badge tone={pt}>{pl}</Badge>{r.status !== 'baru' && <Badge tone={r.status === 'selesai' ? 'green' : 'blue'}>{r.status}</Badge>}</div><span className="text-xs text-ink-mute">Diajukan: {fmtDateTime(r.tgl_lapor)}</span></div>
              <h3 className="mt-2 text-lg font-extrabold text-maroon-700">{cat.label}</h3>
              <div className="mt-3 grid gap-3 rounded-xl bg-surface-tint p-4 text-sm sm:grid-cols-2"><div><p className="text-[11px] font-bold uppercase text-ink-mute">Pihak Bersengketa</p><p className="mt-1 flex items-start gap-1.5"><User className="mt-0.5 h-4 w-4 text-maroon-600" /><span><b>Pelapor:</b> {r.pelapor_nama} <span className="text-xs text-ink-mute">({r.pelapor_fak} • NIM {r.pelapor_nim})</span></span></p>{r.terlapor_nama && <p className="mt-1 flex items-start gap-1.5"><Gavel className="mt-0.5 h-4 w-4 text-maroon-600" /><span><b>Terlapor:</b> {r.terlapor_nama} <span className="text-xs text-ink-mute">({r.terlapor_fak} • NIM {r.terlapor_nim})</span>{r.terlapor_status !== 'aktif' && <Badge tone="red" className="ml-1">{r.terlapor_status}</Badge>}</span></p>}</div>
                <div><p className="text-[11px] font-bold uppercase text-ink-mute">Konteks Transaksi & Lokasi</p>{r.item_judul ? <><p className="mt-1 flex items-start gap-1.5"><Receipt className="mt-0.5 h-4 w-4 text-maroon-600" /><span>{r.item_judul} <b className="text-maroon-700">{rupiah(r.harga_sepakat)}</b></span></p>{r.titik_nama && <p className="mt-1 flex items-start gap-1.5"><MapPin className="mt-0.5 h-4 w-4 text-maroon-600" />{r.titik_nama}</p>}</> : <p className="mt-1 text-xs text-ink-soft">Tidak terkait pesanan tertentu.</p>}</div></div>
              {r.deskripsi && <blockquote className="mt-3 rounded-xl bg-surface-tint p-3 text-sm italic text-ink-soft">“{r.deskripsi}”</blockquote>}
              {r.tindakan && <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-eco-50 p-3 font-sans text-xs text-eco-700">{r.tindakan}</pre>}
              {r.status !== 'selesai' && <div className="mt-4"><ReportActions r={{ id_laporan: r.id_laporan, kode_laporan: r.kode_laporan, status: r.status, id_terlapor: r.id_terlapor, terlapor_status: r.terlapor_status }} /></div>}</article>); })}
        </div>
        <aside className="space-y-5 self-start">
          <section className="card p-5 text-sm"><h2 className="font-extrabold text-maroon-700">Panduan Tindakan SOP Kampus Aman</h2><ol className="mt-3 space-y-2 text-xs text-ink-soft">{[['Titik Temu Resmi', 'Transaksi fisik WAJIB di Gazebo Fakultas, Gedung PKM, atau Perpustakaan Utama Kampus 1, 2, dan 3.'], ['Toleransi Keterlambatan', 'Maksimal 15 menit tanpa kabar sebelum dapat dikategorikan sebagai tindakan Ghosting berulang.'], ['Transparansi Kerusakan', 'Cacat barang yang disembunyikan mewajibkan retur tunai penuh tanpa potongan.'], ['Proteksi Akun Terkait SSO', 'Penalti pelanggaran berat berdampak pada pembekuan hak akses bazar sirkuler kampus.']].map(([t, d], n) => <li key={t} className="flex gap-2"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-maroon-100 text-[11px] font-bold text-maroon-700">{n + 1}</span><span><b className="text-ink">{t}:</b> {d}</span></li>)}</ol></section>
          <section className="card p-5"><div className="flex items-center justify-between"><h2 className="flex items-center gap-2 font-extrabold"><Siren className="h-4 w-4 text-maroon-600" /> Pembekuan Sementara</h2><Badge tone="red">{frozen.length} Akun</Badge></div><ul className="mt-3 space-y-2">{frozen.length === 0 && <li className="text-sm text-ink-soft">Tidak ada akun dibekukan.</li>}{frozen.map((u) => <li key={u.id_user} className="rounded-xl bg-surface-tint p-3 text-xs"><b>{u.nim_nip} ({u.fakultas})</b> <Badge tone="red" className="ml-1">{u.status_akun}</Badge><br /><span className="text-ink-soft">{u.nama}</span></li>)}</ul></section>
          <section className="card p-5"><h2 className="font-extrabold">Komposisi Aduan</h2><ul className="mt-3 space-y-3">{comp.map((c) => { const pct = Math.round((c.n / totalAll) * 100); return <li key={c.kategori} className="text-xs"><div className="flex justify-between font-bold"><span>{REPORT_CATEGORIES[c.kategori].short}</span><span>{pct}%</span></div><div className="mt-1 h-1.5 rounded-full bg-surface-line"><div className="h-full rounded-full bg-maroon-700" style={{ width: `${pct}%` }} /></div></li>; })}</ul></section>
        </aside>
      </div>
    </AdminShell>
  );
}
