import Link from 'next/link';
import { MessageSquare, Bell, Search, ChevronDown, User, LogOut } from 'lucide-react';
import LogoutButton from './LogoutButton';
import { NavLinks, PopularBar } from './NavLinks';
import { Avatar } from './ui';
import { getHeaderCounts } from '@/lib/queries';

export default async function Header({ user }) {
  const c = await getHeaderCounts(user.id_user);
  return (
    <header className="sticky top-0 z-40 border-b border-surface-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-5 py-3">
        <Link href="/" aria-label="ReWali beranda"><img src="/logo.png" alt="ReWali" className="h-9 w-auto" /></Link>
        <NavLinks variant="desktop" />
        <form action="/etalase" className="mx-2 hidden flex-1 md:block" role="search">
          <label className="relative block">
            <span className="sr-only">Cari barang</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-maroon-600" />
            <input name="q" placeholder="Cari buku kuliah, jas almamater, kalkulator, modul praktikum..." className="w-full rounded-xl bg-surface-tint py-2.5 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-maroon-200" />
          </label>
        </form>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <Link href="/chat" className="relative rounded-xl bg-surface-tint p-2.5 text-ink-soft hover:text-maroon-700" aria-label="Pesan">
            <MessageSquare className="h-5 w-5" />
            {c.pesan > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-maroon-600 px-1.5 text-[10px] font-bold text-white">{c.pesan}</span>}
          </Link>
          <Link href="/notifikasi" className="relative rounded-xl bg-surface-tint p-2.5 text-ink-soft hover:text-maroon-700" aria-label="Notifikasi">
            <Bell className="h-5 w-5" />
            {c.notif > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-maroon-600 px-1.5 text-[10px] font-bold text-white">{c.notif}</span>}
          </Link>
          <details className="relative">
            <summary className="flex cursor-pointer items-center gap-2 rounded-xl py-1 pl-1 pr-2 hover:bg-surface-tint">
              <Avatar name={user.nama} />
              <span className="hidden text-left leading-tight sm:block">
                <span className="block text-sm font-bold">{user.nama}</span>
                <span className="block text-[11px] text-ink-soft">{user.nim_nip || '-'} • {user.fakultas || '-'}</span>
              </span>
              <ChevronDown className="h-4 w-4 text-ink-mute" />
            </summary>
            <div className="absolute right-0 mt-2 w-52 rounded-xl border border-surface-line bg-white p-1.5 shadow-pop">
              <Link href="/profil" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-surface-tint"><User className="h-4 w-4" /> Profil saya</Link>
              <LogoutButton className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-maroon-700 hover:bg-maroon-50" />
            </div>
          </details>
        </div>
      </div>
      <NavLinks variant="mobile" />
      <PopularBar />
    </header>
  );
}
