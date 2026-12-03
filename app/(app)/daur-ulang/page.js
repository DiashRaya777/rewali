import { Recycle, Leaf, Users, Check, Truck, Award, Scale, Coins, Download } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { getRecyclePoints, getMyRecycle, getRecycleGlobalStats } from '@/lib/queries';
import { getSaldo } from '@/lib/services/recycle';
import { RECYCLE_TYPES, RECYCLE_STEPS, RECYCLE_STATUS } from '@/lib/constants';
import { fmtDate, rupiah } from '@/lib/format';
import { RecycleForm, RedeemButton } from '@/components/RecycleBits';
import { Badge } from '@/components/ui';

export const metadata = { title: 'Bank Sampah & Daur Ulang — ReWali' };

export default async function DaurUlangPage() {
  const user = await getCurrentUser();
  const [points, mine, g, saldo] = await Promise.all([getRecyclePoints(), getMyRecycle(user.id_user), getRecycleGlobalStats(), getSaldo(user.id_user)]);
  const aktif = mine.find((s) => ['diajukan', 'diterima', 'diproses'].includes(s.status)) || mine[0];
  const selesai = mine.filter((s) => s.status === 'selesai');
  const stepIdx = aktif ? Math.max(0, RECYCLE_STEPS.indexOf(aktif.status)) : 0;
  const stepLabels = ['Diajukan', 'Diterima', 'Penimbangan', 'Poin Masuk'];

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-5 py-6">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-tint px-4 py-2 text-xs text-ink-soft"><span><b className="text-maroon-700">SSO Civitas Terverifikasi:</b> {user.nama} • {user.nim_nip} ({user.fakultas})</span><span>Operasional Drop Point - Senin - Jumat (08.00 - 15.30 WIB)</span></div>
      <section className="grid gap-6 rounded-[28px] bg-gradient-to-br from-maroon-600 via-maroon-700 to-maroon-900 p-8 text-white lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col justify-center"><span className="chip w-fit border border-white/20 bg-white/10 text-white"><Recycle className="h-3 w-3" /> Program Circular Waste Kampus Hijau Walisongo</span>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight">Bank Sampah & Daur Ulang Kampus ReWali</h1>
          <p className="mt-3 max-w-lg text-sm text-white/85">Tukarkan skripsi usang, kardus kemasan, sampah plastik kegiatan, dan e-waste perkuliahan menjadi tabungan Eco-Point resmi serta dukung target Net Zero Waste UIN Walisongo Semarang.</p></div>
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3 text-center">{[[Math.round(g.kg).toLocaleString('id-ID') + ' Kg', 'Sampah Terdaur Ulang', Leaf], [g.akurasi + '%', 'Daur Ulang Tepat', Check], [Number(g.civitas).toLocaleString('id-ID') + '+', 'Civitas Aktif', Users]].map(([v, l, I]) => (<div key={l} className="rounded-2xl bg-white p-3 text-maroon-700"><I className="mx-auto h-4 w-4" /><p className="text-lg font-extrabold">{v}</p><p className="text-[10px] font-semibold text-ink-soft">{l}</p></div>))}</div>
          <div className="rounded-2xl bg-white p-4 text-ink"><p className="text-xs font-bold text-maroon-700">Alur Cepat Daur Ulang Kampus</p><div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">{[['Pilah Sampah', 'Pisahkan di Kos/Fakultas'], ['Timbang Resmi', 'Drop Point Kampus 3'], ['Raih Eco-Point', 'Poin masuk otomatis']].map(([t, s], n) => <div key={t} className="rounded-xl bg-surface-tint p-2"><span className="mx-auto mb-1 grid h-6 w-6 place-items-center rounded-full bg-maroon-700 text-[11px] font-bold text-white">{n + 1}</span><p className="font-bold">{t}</p><p className="text-[10px] text-ink-soft">{s}</p></div>)}</div></div>
          <div className="flex items-center justify-between rounded-2xl bg-white p-4 text-ink"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-maroon-700 text-white"><Leaf className="h-5 w-5" /></span><div><p className="text-xs text-ink-soft">Saldo Eco-Point {user.nama.split(' ')[0]} {user.nama.split(' ')[1] || ''}</p><p className="text-2xl font-extrabold text-maroon-700">{saldo.toLocaleString('id-ID')} <span className="text-xs font-semibold text-ink-soft">Poin Terkumpul</span></p></div></div><div className="text-right"><RedeemButton saldo={saldo} /><p className="mt-1 text-[11px] text-ink-soft">Setara {rupiah(saldo * 100)},-</p></div></div>
        </div>
      </section>
      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-surface-tint p-4 text-xs"><div className="mr-4"><p className="flex items-center gap-1.5 font-bold text-maroon-700"><Coins className="h-4 w-4" /> Panduan Resmi Pricelist Poin Bank Sampah UIN Walisongo</p><p className="text-ink-soft">Pastikan material bersih, kering, dan dipisahkan menurut kategori untuk perolehan poin optimal.</p></div>
        {Object.values(RECYCLE_TYPES).map((t) => <span key={t.label} className="rounded-lg bg-white px-3 py-2 font-bold text-maroon-700 shadow-card">{t.label.split(' ')[0]} : {t.pts}</span>)}</div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <RecycleForm points={JSON.parse(JSON.stringify(points))} />
        <div className="space-y-6">
          <section className="card p-5"><div className="flex items-center justify-between"><h2 className="flex items-center gap-2 font-extrabold text-maroon-700"><Scale className="h-4 w-4" /> Pelacakan Status Pengajuan</h2>{mine.filter((s) => ['diajukan', 'diterima', 'diproses'].includes(s.status)).length > 0 && <Badge tone="red">{mine.filter((s) => ['diajukan', 'diterima', 'diproses'].includes(s.status)).length} Aktif</Badge>}</div>
            {!aktif ? <p className="mt-4 text-sm text-ink-soft">Belum ada pengajuan. Isi formulir di samping untuk memulai.</p> : (
              <div className="mt-4 rounded-2xl bg-maroon-50/50 p-4"><p className="text-xs font-bold text-ink-soft">ID Pengajuan: #{aktif.kode_setor}</p>
                <div className="mt-2 flex items-start justify-between gap-2"><div><p className="font-bold">{RECYCLE_TYPES[aktif.jenis_limbah].label}</p><p className="text-xs text-ink-soft">Estimasi: {aktif.estimasi_berat} {RECYCLE_TYPES[aktif.jenis_limbah].unit} • {aktif.nama_titik}</p></div><Badge tone={RECYCLE_STATUS[aktif.status].tone}>{RECYCLE_STATUS[aktif.status].label}</Badge></div>
                {aktif.status === 'ditolak' ? <p className="mt-3 rounded-xl bg-white p-3 text-xs text-maroon-700"><b>Ditolak:</b> {aktif.alasan_tolak}. Anda dapat memilih donasi atau drop point lain.</p> : (
                  <ol className="mt-4 grid grid-cols-4 gap-1 text-center text-[10px] font-semibold">{stepLabels.map((l, n) => (<li key={l}><span className={`mx-auto grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold ${n < stepIdx || aktif.status === 'selesai' ? 'bg-maroon-700 text-white' : n === stepIdx ? 'border-2 border-maroon-700 bg-white text-maroon-700' : 'bg-surface-line text-ink-mute'}`}>{n < stepIdx || aktif.status === 'selesai' ? <Check className="h-3.5 w-3.5" /> : n + 1}</span><span className={n <= stepIdx ? 'text-maroon-700' : 'text-ink-mute'}>{l}</span></li>))}</ol>)}
                <p className="mt-3 rounded-xl bg-white p-2.5 text-xs text-ink-soft">{aktif.status === 'selesai' ? <>Terkreditkan <b className="text-maroon-700">+{aktif.eco_poin} Eco-Poin</b></> : aktif.berat_aktual ? <>Ditimbang: <b>{aktif.berat_aktual} {RECYCLE_TYPES[aktif.jenis_limbah].unit}</b> — estimasi <b className="text-maroon-700">+{Math.round(aktif.berat_aktual * RECYCLE_TYPES[aktif.jenis_limbah].rate)} Eco-Poin</b></> : <>Estimasi <b className="text-maroon-700">+{Math.round(aktif.estimasi_berat * RECYCLE_TYPES[aktif.jenis_limbah].rate)} Eco-Poin</b> setelah verifikasi</>}</p></div>)}</section>
          <section className="card p-5"><h2 className="flex items-center gap-2 font-extrabold text-maroon-700"><Coins className="h-4 w-4" /> Riwayat Penukaran Terakhir</h2>
            <ul className="mt-3 space-y-2">{selesai.length === 0 && <li className="text-sm text-ink-soft">Belum ada setoran selesai.</li>}{selesai.slice(0, 4).map((s) => (<li key={s.id_setor} className="flex items-center justify-between rounded-xl bg-surface-tint p-3 text-sm"><div><p className="font-bold">{s.berat_aktual} {RECYCLE_TYPES[s.jenis_limbah].unit === 'kg' ? 'Kg' : 'Unit'} {RECYCLE_TYPES[s.jenis_limbah].label}</p><p className="text-xs text-ink-soft">{fmtDate(s.tgl_update)} • {s.nama_titik.split('(')[0]}</p></div><div className="text-right"><b className="text-maroon-700">+{s.eco_poin} Poin</b><p className="text-[10px] font-semibold text-eco-700">Berhasil Dikreditkan</p></div></li>))}</ul></section>
          <section className="rounded-2xl bg-maroon-800 p-5 text-white"><p className="flex items-center gap-2 font-bold"><Award className="h-4 w-4" /> E-Sertifikat Kontribusi Green Campus</p><p className="mt-1 text-xs text-white/80">Anda telah berkontribusi mendaur ulang limbah kampus dan tercatat dalam portofolio kegiatan kemahasiswaan.</p><p className="mt-2 text-xs"><Download className="mr-1 inline h-3 w-3" />Total setoran selesai: <b>{selesai.length}</b> • Total poin diperoleh: <b>{selesai.reduce((a, s) => a + s.eco_poin, 0)}</b></p></section>
          <section className="card p-5"><h2 className="font-extrabold text-maroon-700">Titik Drop Point Terintegrasi</h2><ul className="mt-3 space-y-3">{points.map((p) => (<li key={p.id_titik} className="text-sm"><div className="flex justify-between"><b>{p.nama_titik}</b><span className="text-xs text-ink-soft">{Math.round((p.terisi_kg / p.kapasitas_kg) * 100)}% penuh</span></div><div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-line"><div className="h-full rounded-full bg-maroon-600" style={{ width: `${Math.min(100, (p.terisi_kg / p.kapasitas_kg) * 100)}%` }} /></div><p className="mt-1 text-[11px] text-ink-mute">{p.jam_operasional}</p></li>))}</ul></section>
        </div>
      </div>
    </main>
  );
}
