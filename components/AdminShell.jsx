import Link from 'next/link';
import { Home, Search, Bell, ShieldCheck, Gavel, Recycle, Flag, BookOpen, FlaskConical, Armchair, Calculator, Shirt, LogOut } from 'lucide-react';
import { Avatar } from './ui';
import LogoutButton from './LogoutButton';
import { getAdminBadges, getHeaderCounts } from '@/lib/queries';

export default async function AdminShell({ user, active, children }) {
  const [b, c] = await Promise.all([getAdminBadges(), getHeaderCounts(user.id_user)]);
  const isAdmin = user.role === 'admin';
  const Item = ({ href, icon: I, label, badge, id }) => (
    <Link href={href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${active === id ? 'bg-maroon-700 text-white shadow-[0_6px_14px_rgba(155,28,28,.25)]' : 'text-ink-soft hover:bg-surface-tint'}`}><I className="h-4 w-4" /><span className="flex-1">{label}</span>{badge > 0 && <span className={`rounded-full px-2 text-[11px] font-bold ${active === id ? 'bg-white/25' : 'bg-maroon-100 text-maroon-700'}`}>{badge}</span>}</Link>
  );
  return (
    <div className="grid min-h-screen lg:grid-cols-[250px_1fr]">
      <aside className="flex flex-col border-r border-surface-line bg-white p-4 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <Link href={isAdmin ? '/admin' : '/admin/daur-ulang'} className="mb-6 block px-2 pt-2"><img src="/logo.png" alt="ReWali" className="h-9 w-auto" /></Link>
        <nav className="space-y-6" aria-label="Menu admin">
          {isAdmin && (<div><p className="mb-2 px-3 text-[11px] font-bold tracking-wide text-ink-mute">NAVIGASI UTAMA</p><div className="space-y-1">
            <Item href="/admin" icon={Home} label="Beranda" id="home" />
            <Item href="/admin/moderasi?kategori=1" icon={BookOpen} label="Buku & Diktat" id="k1" />
            <Item href="/admin/moderasi?kategori=5" icon={FlaskConical} label="Alat Praktikum" id="k5" />
            <Item href="/admin/moderasi?kategori=4" icon={Armchair} label="Perlengkapan Kos" id="k4" />
            <Item href="/admin/moderasi?kategori=3" icon={Calculator} label="Elektronik Kuliah" id="k3" />
            <Item href="/admin/moderasi?kategori=2" icon={Shirt} label="Fashion & Pakaian" id="k2" /></div></div>)}
          <div><p className="mb-2 px-3 text-[11px] font-bold tracking-wide text-ink-mute">{isAdmin ? 'PANEL ADMIN / SISTEM' : 'PANEL MITRA DAUR ULANG'}</p><div className="space-y-1">
            {isAdmin && <Item href="/admin/verifikasi" icon={ShieldCheck} label="Verifikasi Civitas" badge={b.verifikasi} id="verifikasi" />}
            {isAdmin && <Item href="/admin/moderasi" icon={Gavel} label="Moderasi Barang" badge={b.moderasi} id="moderasi" />}
            <Item href="/admin/daur-ulang" icon={Recycle} label="Daur Ulang" badge={b.daur} id="daur" />
            {isAdmin && <Item href="/admin/laporan" icon={Flag} label="Laporan & Aduan" badge={b.laporan} id="laporan" />}</div></div>
        </nav>
        <div className="mt-auto pt-6"><div className="rounded-xl bg-surface-tint p-3 text-xs"><p className="flex items-center gap-2 font-bold"><span className="h-2 w-2 rounded-full bg-maroon-600" /> Walisongo EcoHub</p><p className="text-ink-soft">Zona Aman Kampus III • Sistem aktif</p></div></div>
      </aside>
      <div className="min-w-0 bg-surface">
        <header className="sticky top-0 z-30 flex items-center gap-4 border-b border-surface-line bg-white/90 px-6 py-3 backdrop-blur">
          <form action="/admin/moderasi" className="flex-1" role="search"><label className="relative block max-w-xl"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" /><span className="sr-only">Cari</span><input name="q" placeholder="Cari barang preloved, NIM, atau tiket laporan..." className="w-full rounded-xl bg-surface-tint py-2.5 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-maroon-200" /></label></form>
          <Link href="/notifikasi" className="relative rounded-xl bg-surface-tint p-2.5 text-ink-soft" aria-label="Notifikasi"><Bell className="h-5 w-5" />{c.notif > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-maroon-600 px-1.5 text-[10px] font-bold text-white">{c.notif}</span>}</Link>
          <details className="relative"><summary className="flex cursor-pointer items-center gap-2"><Avatar name={user.nama} /><span className="hidden text-left leading-tight sm:block"><span className="block text-sm font-bold">{user.nama}</span><span className="block text-[11px] text-ink-soft">{isAdmin ? 'Admin Rewali' : 'Mitra Daur Ulang'}</span></span></summary>
            <div className="absolute right-0 mt-2 w-48 rounded-xl border border-surface-line bg-white p-1.5 shadow-pop"><LogoutButton className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-maroon-700 hover:bg-maroon-50" /></div></details>
        </header>
        <main className="mx-auto max-w-[1200px] space-y-6 p-6">{children}</main>
      </div>
    </div>
  );
}
