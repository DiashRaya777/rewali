import Link from 'next/link';
import { ClipboardCheck, UserCheck, AlertTriangle, Timer, Mail, BadgeCheck, GraduationCap } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { getVerificationData } from '@/lib/queries';
import AdminShell from '@/components/AdminShell';
import { VerifyActions } from '@/components/AdminBits';
import { StatCard, Badge, Avatar, Empty } from '@/components/ui';
import { CAMPUS_EMAIL, ROLES } from '@/lib/constants';
import { fmtTime, timeAgo } from '@/lib/format';

export default async function VerifikasiPage({ searchParams: sp }) {
  const user = await getCurrentUser();
  const tab = sp.tab || 'semua';
  const { pending, stats, history, counts } = await getVerificationData(tab);
  const total = counts.mhs + counts.dosen + counts.mitra;
  return (
    <AdminShell user={user} active="verifikasi">
      <header className="card bg-gradient-to-r from-white to-maroon-50 p-6"><p className="text-xs font-bold text-maroon-600">PANEL ADMINISTRASI REWALI • UIN WALISONGO SEMARANG</p><h1 className="mt-1 text-3xl font-extrabold text-maroon-700">Verifikasi Identitas & Civitas Kampus</h1><p className="mt-2 max-w-2xl text-sm text-ink-soft">Verifikasi manual pendaftar mahasiswa, dosen, tenaga kependidikan berbasis NIM/NIP, kartu tanda mahasiswa (KTM), dan akun mitra daur ulang untuk integritas ekosistem sirkular.</p></header>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4"><StatCard label="Menunggu Validasi" value={stats.menunggu} icon={ClipboardCheck} hint="Pendaftar baru dalam antrean aktif" /><StatCard label="Terverifikasi Hari Ini" value={stats.hari_ini} icon={UserCheck} tone="green" hint="Disetujui admin" /><StatCard label="Ditolak / Buram" value={stats.ditolak} icon={AlertTriangle} tone="red" hint="Butuh unggah ulang berkas" /><StatCard label="Rata-rata Verifikasi" value="12" unit="Mnt" icon={Timer} tone="blue" hint="SLA Kampus < 1 Jam" /></div>
      <section className="card p-5"><div className="flex flex-wrap items-center gap-2">{[['semua', `Semua Permohonan (${total})`], ['mahasiswa', `Mahasiswa S1/S2 (${counts.mhs})`], ['dosen', `Dosen & Tendik (${counts.dosen})`], ['mitra', `Mitra Daur Ulang (${counts.mitra})`]].map(([k, l]) => <Link key={k} href={`/admin/verifikasi?tab=${k}`} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === k ? 'bg-maroon-700 text-white' : 'bg-surface-tint text-ink-soft'}`}>{l}</Link>)}</div>
        <div className="mt-5 space-y-3">{pending.length === 0 && <Empty icon={UserCheck} title="Tidak ada permohonan menunggu">Semua pendaftar sudah diproses.</Empty>}
          {pending.map((u) => { const campus = CAMPUS_EMAIL.test(u.email); return (
            <article key={u.id_user} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-surface-tint p-4"><div className="flex items-center gap-4"><Avatar name={u.nama} size="lg" tone="soft" /><div><p className="flex flex-wrap items-center gap-2 font-extrabold">{u.nama} <Badge tone="red">{ROLES[u.role]}</Badge>{u.angkatan && <Badge tone="red">Angkatan {u.angkatan}</Badge>}</p>
              {u.nim_nip && <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold"><BadgeCheck className="h-4 w-4 text-maroon-600" /> {u.role === 'dosen_tendik' ? 'NIP' : 'NIM'}: {u.nim_nip}</p>}<p className="text-sm text-ink-soft">{u.fakultas || '-'}{u.prodi ? ` - ${u.prodi}` : ''} • WA {u.no_whatsapp} • daftar {timeAgo(u.tgl_daftar)}</p>
              <p className={`mt-1 flex items-center gap-1.5 text-xs font-semibold ${campus ? 'text-eco-700' : 'text-maroon-600'}`}><Mail className="h-3.5 w-3.5" /> {u.email} — {campus ? 'Email kampus' : 'Non-SSO Email (Registrasi Manual)'}</p></div></div><VerifyActions id={u.id_user} /></article>); })}</div></section>
      <section className="card p-5"><div className="flex items-center justify-between"><div><h2 className="text-lg font-extrabold">Riwayat Aktivitas Verifikasi Terkini</h2><p className="text-xs text-ink-soft">Daftar transaksi verifikasi yang telah divalidasi dan disinkronkan ke sistem.</p></div></div>
        <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead><tr className="bg-maroon-50 text-[11px] font-bold uppercase text-ink-soft"><th className="p-3">Civitas / Pemohon</th><th className="p-3">Identitas (NIM/NIP)</th><th className="p-3">Fakultas / Unit</th><th className="p-3">Status Validasi</th><th className="p-3">Waktu Selesai</th><th className="p-3">Verifikator</th></tr></thead><tbody>
          {history.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-ink-soft">Belum ada riwayat.</td></tr>}
          {history.map((h) => <tr key={h.id_user} className="border-t border-surface-line"><td className="p-3"><span className="flex items-center gap-2"><Avatar name={h.nama} size="sm" tone="soft" /><b>{h.nama}</b></span></td><td className="p-3 font-mono text-xs">{h.nim_nip || '-'}</td><td className="p-3 text-xs">{h.fakultas || '-'}</td><td className="p-3"><Badge tone={h.status_verifikasi === 'verified' ? 'green' : 'red'}>{h.status_verifikasi === 'verified' ? 'Terverifikasi SSO' : 'Ditolak'}</Badge></td><td className="p-3 text-xs">{timeAgo(h.verified_at)}</td><td className="p-3 text-xs">{h.verifikator}</td></tr>)}</tbody></table></div></section>
    </AdminShell>
  );
}
