import Link from 'next/link';
import { Leaf, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-surface-line bg-surface-tint">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 md:grid-cols-[1.6fr_1.2fr_1fr_1.2fr]">
        <div>
          <img src="/logo.png" alt="ReWali" className="h-9 w-auto" />
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-soft">
            Platform ekonomi sirkular resmi sivitas akademika UIN Walisongo Semarang. Memperpanjang siklus hidup barang preloved perkuliahan demi kampus hijau yang islami, akuntabel, dan berkelanjutan.
          </p>
          <div className="mt-4 rounded-xl bg-white p-3 text-xs text-ink-soft shadow-card">
            <p className="flex items-center gap-1.5 font-bold text-maroon-700"><Leaf className="h-3.5 w-3.5" /> Komitmen Kampus Berkelanjutan</p>
            <p className="mt-1">Mendukung Green Campus UIN Walisongo dengan menekan jejak karbon lewat sirkulasi buku, gawai, mebel kos, dan peralatan praktikum.</p>
          </div>
        </div>
        <div>
          <h4 className="text-sm font-bold">Panduan Aman COD Kampus</h4>
          <ol className="mt-3 space-y-2 text-xs leading-relaxed text-ink-soft">
            <li><b>1. Titik Temu Resmi:</b> Gazebo FST, Perpustakaan Pusat, Kantin Utama Kampus 3, atau Pos Keamanan.</li>
            <li><b>2. Waktu Rekomendasi:</b> Jam operasional kampus (07.30 - 17.00 WIB).</li>
            <li><b>3. Verifikasi Civitas:</b> Pastikan lawan transaksi memiliki identitas NIM/NIP tervalidasi di ReWali.</li>
            <li><b>4. Cek Fisik Barang:</b> Periksa kesesuaian kondisi sebelum konfirmasi penyelesaian transaksi.</li>
          </ol>
        </div>
        <div>
          <h4 className="text-sm font-bold">Kategori Sirkular</h4>
          <ul className="mt-3 space-y-2 text-xs text-ink-soft">
            {[['Buku & Modul Kuliah', 1], ['Jas Almamater & Seragam', 2], ['Perangkat Elektronik & Kalkulator', 3], ['Perlengkapan Lab & Sains', 5], ['Perabot & Kebutuhan Kos', 4]].map(([n, id]) => (
              <li key={id}><Link href={`/etalase?kategori=${id}`} className="hover:text-maroon-700">{n}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold">Layanan Civitas & Bantuan</h4>
          <p className="mt-3 text-xs text-ink-soft">Butuh bantuan moderasi verifikasi barang donasi atau kendala akun SSO Kampus?</p>
          <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-maroon-700"><Mail className="h-3.5 w-3.5" /> rewali@walisongo.ac.id</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-maroon-700"><MapPin className="h-3.5 w-3.5" /> Pusat Layanan Terpadu Gedung Rektorat</p>
        </div>
      </div>
      <div className="border-t border-surface-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-5 py-4 text-xs text-ink-mute">
          <span>© {new Date().getFullYear()} ReWali - Pusat Pengembangan Green Campus UIN Walisongo Semarang. Prototype tugas Sistem Informasi Manajemen.</span>
          <span className="flex gap-4"><span>Kebijakan Sirkular</span><span>Kode Etik Civitas</span><span>FAQ & Regulasi COD</span></span>
        </div>
      </div>
    </footer>
  );
}
