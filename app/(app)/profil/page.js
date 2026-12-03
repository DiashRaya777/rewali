import Link from 'next/link';
import { Check, MapPin, Clock, Star, ShieldCheck, Eye, MessageSquare, Pencil, Plus, Gift, Recycle, Settings, Truck, Package, Share2, Users, AlertTriangle, History } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { getMyItems, getMyItemCounts, getMyOrders, getReviewsReceived, getRating, getMyRecycle } from '@/lib/queries';
import { getSaldo } from '@/lib/services/recycle';
import { queryOne } from '@/lib/db';
import { rupiah, fmtDateTime, fmtDate, timeAgo, discountPct } from '@/lib/format';
import { ITEM_STATUS, ORDER_STATUS, RECYCLE_STATUS, RECYCLE_TYPES } from '@/lib/constants';
import { Avatar, Badge, Stars, Empty } from '@/components/ui';
import OrderActions from '@/components/OrderActions';
import LogoutButton from '@/components/LogoutButton';
import { CancelItemButton, ProfileForm, PrefsPanel } from '@/components/ProfileBits';

export const metadata = { title: 'Profil — ReWali' };

const TABS = [['barang', 'Status Barang Saya', Package], ['transaksi', 'Riwayat Transaksi COD', Truck], ['donasi', 'Donasi & Daur Ulang', Recycle], ['pengaturan', 'Pengaturan & Notifikasi', Settings]];

export default async function ProfilPage({ searchParams: sp }) {
  const user = await getCurrentUser();
  const tab = TABS.some((t) => t[0] === sp.tab) ? sp.tab : 'barang';
  const f = sp.f || 'semua';
  const [counts, rating, orders, reviews, saldo, laporan] = await Promise.all([
    getMyItemCounts(user.id_user), getRating(user.id_user), getMyOrders(user.id_user), getReviewsReceived(user.id_user), getSaldo(user.id_user),
    queryOne("select count(*) as n from reports where id_terlapor=$1 and kategori <> 'lainnya'", [user.id_user]),
  ]);
  const integritas = Math.max(0, 100 - laporan.n * 10);
  const activeOrders = orders.filter((o) => o.status === 'disetujui');
  const items = tab === 'barang' ? await getMyItems(user.id_user, f) : [];
  const myDonasi = tab === 'donasi' ? (await getMyItems(user.id_user, 'semua')).filter((i) => i.jenis_penawaran === 'donasi') : [];
  const myRecycle = tab === 'donasi' ? await getMyRecycle(user.id_user) : [];
  const pendingReqs = orders.filter((o) => o.status === 'menunggu' && o.peran === 'jual');

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-5 py-6">
      <section className="card overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-maroon-800 via-maroon-600 to-rose-600" />
        <div className="relative flex flex-wrap items-start justify-between gap-4 px-6 pb-6">
          <div className="flex flex-wrap items-start gap-4"><div className="-mt-12 rounded-2xl bg-white p-1.5 shadow-card"><Avatar name={user.nama} size="xl" /></div>
            <div className="pt-3"><div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-extrabold">{user.nama}</h1><Badge tone="green"><ShieldCheck className="h-3 w-3" /> Terverifikasi SSO Walisongo</Badge><Badge tone="red">Integritas COD: {integritas}% ({laporan.n} Pelanggaran)</Badge></div>
              <p className="mt-1 text-sm font-semibold text-ink-soft">{user.role === 'dosen_tendik' ? 'NIP' : 'NIM'}: {user.nim_nip} • {user.prodi || '-'} • {user.fakultas}</p>
              <p className="mt-1 max-w-xl text-xs text-maroon-600">{user.bio || 'Belum ada bio. Tambahkan di tab Pengaturan.'}</p></div></div>
          <div className="flex gap-2 pt-3"><Link href="/profil?tab=pengaturan" className="btn-ghost"><Pencil className="h-4 w-4" /> Edit Profil & Kontak</Link><LogoutButton className="btn-soft" /></div>
        </div>
      </section>

      <nav className="flex flex-wrap gap-1 rounded-full bg-surface-line/60 p-1.5" aria-label="Tab profil">
        {TABS.map(([k, l, I]) => <Link key={k} href={`/profil?tab=${k}`} className={`tab flex items-center gap-2 ${tab === k ? 'tab-active' : ''}`}><I className="h-4 w-4" /> {l}{k === 'barang' && <span className={`rounded-full px-1.5 text-[11px] ${tab === k ? 'bg-white/25' : 'bg-maroon-700 text-white'}`}>{counts.semua}</span>}{k === 'transaksi' && pendingReqs.length > 0 && <span className="h-2 w-2 rounded-full bg-maroon-600" />}</Link>)}
      </nav>

      <div className="flex flex-wrap gap-3"><Link href="/unggah" className="btn-primary"><Plus className="h-4 w-4" /> Unggah Barang Baru</Link><Link href="/unggah" className="btn-soft"><Gift className="h-4 w-4" /> Donasikan</Link></div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {tab === 'barang' && (<>
            <div className="card flex flex-wrap items-center gap-2 p-3">{[['semua', 'Semua', counts.semua], ['moderasi', 'Menunggu ACC Kurator', counts.moderasi], ['tayang', 'Tayang di Etalase', counts.tayang], ['tuntas', 'Terjual / Tuntas', counts.tuntas]].map(([k, l, n]) => <Link key={k} href={`/profil?tab=barang&f=${k}`} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${f === k ? 'bg-maroon-700 text-white' : 'text-ink-soft hover:bg-surface-tint'}`}>{l} <span className={`ml-1 rounded-md px-1.5 text-xs ${f === k ? 'bg-white/25' : 'bg-surface-tint'}`}>{n}</span></Link>)}</div>
            {items.length === 0 ? <Empty icon={Package} title="Belum ada barang">Unggah barang preloved atau donasi pertama Anda.</Empty> : items.map((it) => {
              const st = ITEM_STATUS[it.status];
              const donasi = it.jenis_penawaran === 'donasi';
              return (
                <article key={it.id_item} className="card flex flex-col gap-4 p-4 sm:flex-row">
                  <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl bg-surface-tint sm:w-44">{it.foto && <img src={it.foto} alt={it.judul} className="h-full w-full object-cover" />}{donasi && <span className="chip absolute left-2 top-2 bg-maroon-700 text-white">Donasi Sukarela (Rp 0)</span>}{it.status === 'tersedia' && <span className="chip absolute left-2 top-2 bg-eco-600 text-white"><Check className="h-3 w-3" /> Tayang Aktif</span>}</div>
                  <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-ink-soft"><span>{it.nama_kategori} • {it.penjual_fakultas}</span><Badge tone={st.tone}>{st.label}</Badge></div>
                    <h3 className="mt-1 text-lg font-extrabold leading-snug">{it.judul}</h3>
                    <p className="mt-1"><span className="text-xl font-extrabold text-maroon-700">{donasi ? 'GRATIS / Donasi Mahasiswa' : rupiah(it.harga)}</span>{!donasi && it.harga_asli > it.harga && <span className="ml-2 text-xs text-ink-mute line-through">{rupiah(it.harga_asli)}</span>}<span className="ml-3 text-[11px] text-ink-mute">Diajukan {timeAgo(it.tgl_unggah)}</span></p>
                    {it.status === 'menunggu_moderasi' && <p className="mt-2 flex gap-2 rounded-xl border border-gold-100 bg-gold-50 p-3 text-xs text-gold-600"><Clock className="mt-0.5 h-4 w-4 shrink-0" /> Kurasi: Sedang dicek kesesuaian kurikulum dan kelengkapan oleh tim kurator. Estimasi ACC ≤ 24 jam kerja.</p>}
                    {['perlu_revisi', 'ditolak'].includes(it.status) && <p className="mt-2 flex gap-2 rounded-xl border border-maroon-200 bg-maroon-50 p-3 text-xs text-maroon-700"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> <span><b>Catatan Kurator Verifikasi:</b> {it.catatan_kurator}</span></p>}
                    {it.status === 'tersedia' && <p className="mt-2 text-xs text-ink-soft"><Eye className="mr-1 inline h-3.5 w-3.5" />{it.jumlah_dilihat}x dilihat • <MessageSquare className="mr-1 inline h-3.5 w-3.5" />{it.jumlah_pesanan} {donasi ? 'permohonan' : 'penawaran'}{it.titik_nama && <> • <MapPin className="mr-1 inline h-3.5 w-3.5 text-eco-600" />{it.titik_nama}</>}</p>}
                    <div className="mt-3 flex flex-wrap justify-end gap-2">
                      {it.status === 'menunggu_moderasi' && <><Link href={`/unggah?edit=${it.id_item}`} className="btn-ghost btn-sm">Edit Detail</Link><CancelItemButton id={it.id_item} /></>}
                      {['perlu_revisi', 'ditolak'].includes(it.status) && <><Link href={`/unggah?edit=${it.id_item}`} className="btn-dark btn-sm">Perbaiki & Upload Ulang</Link><CancelItemButton id={it.id_item} label="Batalkan" /></>}
                      {it.status === 'tersedia' && <><Link href={`/barang/${it.id_item}`} className="btn-ghost btn-sm">Lihat di Etalase</Link>{it.jumlah_pesanan > 0 && <Link href="/profil?tab=transaksi" className="btn-dark btn-sm"><Users className="h-3.5 w-3.5" /> Lihat {donasi ? 'Permohonan' : 'Pesanan'} ({it.jumlah_pesanan})</Link>}<CancelItemButton id={it.id_item} label="Nonaktifkan" /></>}
                      {['dipesan', 'selesai'].includes(it.status) && <Link href="/profil?tab=transaksi" className="btn-ghost btn-sm">Lihat Transaksi</Link>}
                    </div></div></article>);
            })}</>)}

          {tab === 'transaksi' && (orders.length === 0 ? <Empty icon={Truck} title="Belum ada transaksi">Pesanan dan permohonan donasi Anda akan muncul di sini.</Empty> : orders.map((o) => {
            const jual = o.peran === 'jual';
            const st = ORDER_STATUS[o.status];
            return (
              <article key={o.id_order} className="card flex flex-col gap-4 p-4 sm:flex-row">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-surface-tint">{o.foto && <img src={o.foto} alt="" className="h-full w-full object-cover" />}</div>
                <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-[11px] font-bold text-ink-mute">#{o.kode_transaksi} • {jual ? 'Anda penjual/donatur' : 'Anda pembeli/penerima'}</p><Badge tone={st.tone}>{st.label}</Badge></div>
                  <h3 className="font-extrabold">{o.judul}</h3>
                  <p className="text-sm text-ink-soft">{jual ? `Pembeli: ${o.pembeli_nama} (${o.pembeli_fakultas})` : `Penjual: ${o.penjual_nama}`} • <b className="text-maroon-700">{o.jenis_penawaran === 'donasi' ? 'GRATIS' : rupiah(o.harga_sepakat)}</b></p>
                  <p className="mt-1 text-xs text-ink-soft">{o.titik_nama && <><MapPin className="mr-1 inline h-3 w-3 text-eco-600" />{o.titik_nama} </>}{o.waktu_temu && <><Clock className="ml-2 mr-1 inline h-3 w-3" />{fmtDateTime(o.waktu_temu)}</>}</p>
                  {o.status === 'disetujui' && !jual && <p className="mt-2 rounded-lg bg-maroon-50 p-2 text-xs text-maroon-700">Kode PIN serah terima Anda: <b className="text-base">{o.kode_pin}</b> — tunjukkan saat bertemu.</p>}
                  {o.status === 'batal' && o.alasan_batal && <p className="mt-1 text-xs text-ink-mute">Alasan: {o.alasan_batal}</p>}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><OrderActions compact peran={o.peran} order={o} /><Link href={`/chat?item=${o.id_item}&with=${jual ? o.id_pembeli : o.id_penjual}`} className="btn-ghost btn-sm"><MessageSquare className="h-3.5 w-3.5" /> Chat</Link></div></div></article>);
          }))}

          {tab === 'donasi' && (<>
            <section className="card p-5"><h2 className="font-extrabold">Barang Donasi Saya</h2>{myDonasi.length === 0 ? <p className="mt-2 text-sm text-ink-soft">Belum ada donasi. <Link href="/unggah" className="font-bold text-maroon-700">Donasikan barang</Link></p> : <ul className="mt-3 space-y-2">{myDonasi.map((i) => <li key={i.id_item} className="flex items-center justify-between rounded-xl bg-surface-tint p-3 text-sm"><span className="font-semibold">{i.judul}</span><Badge tone={ITEM_STATUS[i.status].tone}>{ITEM_STATUS[i.status].label}</Badge></li>)}</ul>}</section>
            <section className="card p-5"><div className="flex items-center justify-between"><h2 className="font-extrabold">Pengajuan Daur Ulang Saya</h2><Link href="/daur-ulang" className="text-sm font-bold text-maroon-700">Ajukan baru</Link></div>{myRecycle.length === 0 ? <p className="mt-2 text-sm text-ink-soft">Belum ada pengajuan.</p> : <ul className="mt-3 space-y-2">{myRecycle.map((s) => <li key={s.id_setor} className="flex items-center justify-between gap-2 rounded-xl bg-surface-tint p-3 text-sm"><span><b>{s.kode_setor}</b> — {RECYCLE_TYPES[s.jenis_limbah].label} ({s.berat_aktual || s.estimasi_berat} {RECYCLE_TYPES[s.jenis_limbah].unit})<span className="block text-xs text-ink-soft">{fmtDate(s.tgl_setor)} • {s.nama_titik}</span></span><span className="text-right"><Badge tone={RECYCLE_STATUS[s.status].tone}>{RECYCLE_STATUS[s.status].label}</Badge>{s.eco_poin > 0 && <b className="mt-1 block text-xs text-maroon-700">+{s.eco_poin} poin</b>}</span></li>)}</ul>}</section></>)}

          {tab === 'pengaturan' && (<><ProfileForm user={JSON.parse(JSON.stringify(user))} /><PrefsPanel initial={user.pref_notif} /></>)}
        </div>

        <aside className="space-y-5 self-start">
          <section className="card p-5"><h2 className="flex items-center gap-2 font-extrabold"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Janji Temu COD Aktif {activeOrders.length > 0 && <Badge tone="amber" className="ml-auto">Hari Ini</Badge>}</h2>
            {activeOrders.length === 0 ? <p className="mt-3 text-sm text-ink-soft">Tidak ada janji temu aktif.</p> : activeOrders.slice(0, 2).map((o) => { const jual = o.peran === 'jual'; return (
              <div key={o.id_order} className="mt-3 rounded-2xl bg-maroon-50/60 p-4 text-sm"><p className="text-[11px] font-bold text-ink-mute">#{o.kode_transaksi}</p>
                <div className="mt-1 flex items-center gap-2"><Avatar name={jual ? o.pembeli_nama : o.penjual_nama} size="sm" tone="soft" /><div><p className="font-bold">{jual ? o.pembeli_nama : o.penjual_nama}</p><p className="text-[11px] text-ink-soft">{jual ? `Pembeli • ${o.pembeli_fakultas}` : 'Penjual'}</p></div></div>
                <p className="mt-2 text-xs text-ink-soft"><MapPin className="mr-1 inline h-3 w-3 text-maroon-600" /><b>Titik Temu:</b> {o.titik_nama}</p>{o.waktu_temu && <p className="text-xs text-ink-soft"><Clock className="mr-1 inline h-3 w-3 text-maroon-600" /><b>Waktu Temu:</b> {fmtDateTime(o.waktu_temu)}</p>}<p className="text-xs text-ink-soft"><Package className="mr-1 inline h-3 w-3 text-maroon-600" /><b>Barang:</b> {o.judul}</p>
                <Link href={`/chat?item=${o.id_item}&with=${jual ? o.id_pembeli : o.id_penjual}`} className="btn-dark mt-3 w-full"><MessageSquare className="h-4 w-4" /> Chat {(jual ? o.pembeli_nama : o.penjual_nama).split(' ')[0]}</Link>
                <p className="mt-3 rounded-lg bg-white p-2 text-[11px] text-maroon-700"><ShieldCheck className="mr-1 inline h-3 w-3" />{jual ? 'Minta pembeli menunjukkan Kode PIN unik COD saat serah terima.' : <>Tunjukkan <b>Kode PIN Unik COD ({o.kode_pin})</b> kepada penjual saat memeriksa fisik barang.</>}</p></div>); })}</section>
          <section className="card p-5"><div className="flex items-center justify-between"><h2 className="font-extrabold">Ulasan & Reputasi Terkini</h2><span className="flex items-center gap-1 text-sm font-extrabold text-amber-600"><Star className="h-4 w-4 fill-amber-400 text-amber-400" />{Number(rating.rata_rating).toFixed(1)} ({rating.jumlah_ulasan} Ulasan)</span></div>
            <ul className="mt-3 space-y-3">{reviews.length === 0 && <li className="text-sm text-ink-soft">Belum ada ulasan.</li>}{reviews.slice(0, 3).map((r, n) => (<li key={n} className="rounded-xl bg-surface-tint p-3 text-xs"><div className="flex items-center justify-between"><span className="flex items-center gap-2"><Avatar name={r.nama} size="sm" tone="soft" /><b>{r.nama} ({r.fakultas})</b></span><Stars value={r.rating} size={11} /></div>{r.komentar && <p className="mt-1.5 italic text-ink-soft">“{r.komentar}”</p>}<p className="mt-1 text-[10px] text-ink-mute">{timeAgo(r.tgl_ulasan)} • {r.judul}</p></li>))}</ul>
            <Link href="/profil?tab=transaksi" className="mt-3 block text-center text-sm font-bold text-maroon-700">Lihat Semua Riwayat Transaksi Selesai →</Link></section>
        </aside>
      </div>
      <section className="card flex flex-wrap items-center justify-between gap-4 p-5"><div className="flex items-start gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-maroon-100 text-maroon-600"><ShieldCheck className="h-5 w-5" /></span><div><h2 className="font-extrabold">Protokol Keamanan Transaksi Mahasiswa UIN Walisongo</h2><p className="max-w-2xl text-sm text-ink-soft">Semua transaksi di ReWali diikat oleh identitas SSO resmi universitas. Dilarang meminta transfer uang di luar kesepakatan temu fisik resmi di zona aman kampus (Gazebo FST, Kantin Utama Kampus 3, Pos Satpam, atau Perpustakaan).</p></div></div><Link href="/chat" className="btn-dark">Laporkan Kendala Civitas</Link></section>
    </main>
  );
}
