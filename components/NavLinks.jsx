'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [['/', 'Beranda'], ['/etalase', 'Etalase'], ['/daur-ulang', 'Bank Sampah'], ['/unggah', 'Jual / Donasi']];
const POPULER = ['Buku Kalkulus', 'Jas Almamater L', 'Kalkulator Casio fx-991EX', 'Kipas Meja Kos'];
const active = (path, href) => (href === '/' ? path === '/' : path.startsWith(href));

export function NavLinks({ variant }) {
  const path = usePathname();
  if (variant === 'mobile')
    return (
      <nav className="flex gap-1 overflow-x-auto border-t border-surface-line px-4 py-2 lg:hidden" aria-label="Navigasi seluler">
        {NAV.map(([h, l]) => <Link key={h} href={h} className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${active(path, h) ? 'bg-maroon-100 text-maroon-700' : 'text-ink-soft'}`}>{l}</Link>)}
      </nav>
    );
  return (
    <nav className="ml-2 hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
      {NAV.map(([h, l]) => <Link key={h} href={h} aria-current={active(path, h) ? 'page' : undefined} className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${active(path, h) ? 'bg-maroon-100 text-maroon-700' : 'text-ink-soft hover:bg-surface-tint'}`}>{l}</Link>)}
    </nav>
  );
}

export function PopularBar() {
  if (usePathname() !== '/') return null;
  return (
    <div className="mx-auto hidden max-w-7xl items-center gap-2 px-5 pb-3 text-xs md:flex">
      <span className="text-ink-mute">Pencarian Populer:</span>
      {POPULER.map((p) => <Link key={p} href={`/etalase?q=${encodeURIComponent(p)}`} className="rounded-full bg-surface-tint px-2.5 py-1 font-medium text-ink-soft hover:bg-maroon-100">{p}</Link>)}
      <Link href="/etalase?jenis=donasi" className="rounded-full bg-maroon-100 px-2.5 py-1 font-semibold text-maroon-700">Hibah Rp 0 Maba</Link>
    </div>
  );
}
