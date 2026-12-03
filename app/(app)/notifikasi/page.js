import Link from 'next/link';
import { Bell, Search, Clock, CheckCircle2, Tag, Leaf, Pencil, Star, Megaphone, ShieldCheck, Eye, MessageSquare, History, Check } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { getNotifications } from '@/lib/queries';
import { dayBucket, timeAgo, fmtTime } from '@/lib/format';
import { PrefsPanel, MarkAllRead } from '@/components/ProfileBits';
import { Empty } from '@/components/ui';

export const metadata = { title: 'Notifikasi — ReWali' };

const TYPE = {
  transaksi: { label: 'TRANSAKSI & COD', icon: Clock, cls: 'bg-maroon-100 text-maroon-600', chip: 'bg-maroon-700 text-white', cta: 'Hubungi / Lihat', ctaIcon: MessageSquare },
  kurasi: { label: 'KURASI', icon: CheckCircle2, cls: 'bg-eco-700 text-white', chip: 'bg-eco-50 text-eco-700', cta: 'Lihat Barang', ctaIcon: Eye },
  tawaran: { label: 'TAWARAN HARGA', icon: Tag, cls: 'bg-maroon-700 text-white', chip: 'bg-maroon-100 text-maroon-700', cta: 'Buka Chat', ctaIcon: MessageSquare },
  daur_ulang: { label: 'GREEN CAMPUS • DAUR ULANG', icon: Leaf, cls: 'bg-eco-700 text-white', chip: 'bg-eco-50 text-eco-700', cta: 'Cek Riwayat Poin', ctaIcon: History },
  reputasi: { label: 'REPUTASI CIVITAS', icon: Star, cls: 'bg-amber-200 text-amber-700', chip: 'bg-surface-tint text-ink-soft', cta: 'Lihat Profil', ctaIcon: Eye },
  info: { label: 'INFO & PENGUMUMAN', icon: Megaphone, cls: 'bg-surface-tint text-ink-soft', chip: 'bg-surface-tint text-ink-soft', cta: 'Buka', ctaIcon: Eye },
};
const FILTERS = [['semua', 'Semua Notifikasi', null], ['transaksi', 'Transaksi & Janji COD', ['transaksi', 'tawaran']], ['kurasi', 'Status Kurasi Barang', ['kurasi']], ['daur', 'Daur Ulang & Eco-Point', ['daur_ulang']], ['info', 'Info & Pengumuman', ['info', 'reputasi']]];

export default async function NotifPage({ searchParams: sp }) {
  const user = await getCurrentUser();
  const all = await getNotifications(user.id_user);
  const f = FILTERS.find((x) => x[0] === sp.tipe) || FILTERS[0];
  const q = (sp.q || '').toLowerCase();
  const list = all.filter((n) => (!f[2] || f[2].includes(n.tipe)) && (!q || (n.judul + ' ' + (n.isi || '')).toLowerCase().includes(q)));
  const groups = [];
  for (const n of list) { const b = dayBucket(n.waktu); let g = groups.find((x) => x.b === b); if (!g) groups.push((g = { b, items: [] })); g.items.push(n); }
  const unread = all.filter((n) => !n.dibaca).length;
  const cnt = (keys) => (keys ? all.filter((n) => keys.includes(n.tipe)).length : all.length);

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-5 py-6">
      <header className="flex flex-wrap items-start justify-between gap-4"><div><p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-maroon-600"><Bell className="h-3.5 w-3.5" /> PUSAT KOMUNIKASI KAMPUS HIJAU</p><h1 className="mt-1 text-2xl font-extrabold">Pusat Notifikasi & Aktivitas</h1><p className="max-w-xl text-sm text-ink-soft">Pantau pembaruan status transaksi COD, kurasi unggahan barang, pengajuan daur ulang, dan pengumuman kampus UIN Walisongo.</p></div><MarkAllRead /></header>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">{FILTERS.map(([k, l, keys]) => <Link key={k} href={`/notifikasi?tipe=${k}`} className={`rounded-full px-4 py-2 text-sm font-semibold ${f[0] === k ? 'bg-maroon-700 text-white' : 'bg-white text-ink-soft shadow-card'}`}>{l} <span className={`ml-1 rounded-full px-1.5 text-[11px] ${f[0] === k ? 'bg-white/25' : 'bg-maroon-100 text-maroon-700'}`}>{k === 'semua' ? unread || all.length : cnt(keys)}</span></Link>)}</div>
          <form className="card flex items-center gap-3 p-3"><input type="hidden" name="tipe" value={f[0]} /><label className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" /><input name="q" defaultValue={sp.q || ''} placeholder="Cari riwayat notifikasi..." className="input !pl-9" /></label><button className="btn-ghost">Cari</button></form>
          {groups.length === 0 && <Empty icon={Bell} title="Tidak ada notifikasi">Pembaruan transaksi, kurasi, dan poin daur ulang akan muncul di sini.</Empty>}
          {groups.map((g) => (
            <section key={g.b}><h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold">{g.b}{g.b === 'Hari Ini' && unread > 0 && <span className="chip bg-maroon-100 text-maroon-700">{unread} Belum Dibaca</span>}</h2>
              <div className="space-y-3">{g.items.map((n) => { const t = TYPE[n.tipe]; const I = t.icon; const CI = t.ctaIcon; return (
                <article key={n.id_notif} className={`card flex gap-4 p-4 ${n.urgent && !n.dibaca ? 'bg-maroon-50 ring-1 ring-maroon-200' : ''}`}>
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${t.cls}`}><I className="h-5 w-5" /></span>
                  <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-mute">{n.urgent && <span className="chip bg-maroon-700 text-white">MENDESAK</span>}<span className={`chip ${t.chip}`}>{t.label}</span><span>{fmtTime(n.waktu)} WIB • {timeAgo(n.waktu)}</span>{!n.dibaca && <span className="ml-auto h-2.5 w-2.5 rounded-full bg-maroon-600" aria-label="Belum dibaca" />}</div>
                    <h3 className="mt-1 font-extrabold">{n.judul}</h3>{n.isi && <p className="mt-1 text-sm leading-relaxed text-ink-soft">{n.isi}</p>}
                    {n.tautan && <Link href={n.tautan} className="btn-ghost btn-sm mt-3"><CI className="h-3.5 w-3.5" /> {t.cta}</Link>}</div></article>); })}</div></section>))}
        </div>
        <aside className="space-y-5 self-start"><PrefsPanel initial={user.pref_notif} />
          <div className="rounded-2xl border border-maroon-200 bg-maroon-50 p-5 text-sm"><p className="flex items-center gap-2 font-extrabold text-maroon-700"><ShieldCheck className="h-4 w-4" /> Panduan Keamanan Notifikasi</p><p className="mt-2 text-xs leading-relaxed text-ink-soft">Pihak ReWali atau Panitia UIN Walisongo <b>tidak pernah meminta password SSO Walisongo</b> atau pengiriman transfer di luar metode COD resmi yang disepakati langsung.</p><p className="mt-3 flex items-center gap-2 rounded-lg bg-white p-2 text-xs"><Check className="h-3.5 w-3.5 text-eco-600" /> Verifikasi selalu identitas mahasiswa penjual sebelum serah terima.</p></div></aside>
      </div>
    </main>
  );
}
