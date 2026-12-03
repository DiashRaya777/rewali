'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCheck } from 'lucide-react';
import { api } from './api-client';
import { useToast } from './Toast';

export function CancelItemButton({ id, label = 'Batalkan Pengajuan' }) {
  const router = useRouter();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <button disabled={busy} className="btn-soft btn-sm" onClick={async () => {
      if (!window.confirm('Yakin menonaktifkan barang ini? Pesanan yang masih menunggu akan dibatalkan.')) return;
      setBusy(true);
      try { const d = await api(`/api/items/${id}`, { method: 'DELETE' }); toast(d.message); router.refresh(); } catch (er) { toast(er.message, 'err'); }
      setBusy(false);
    }}>{label}</button>
  );
}

export function ProfileForm({ user }) {
  const router = useRouter();
  const { toast } = useToast();
  const [f, setF] = useState({ bio: user.bio || '', no_whatsapp: user.no_whatsapp || '', prodi: user.prodi || '' });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setErr({});
    try { const d = await api('/api/profile', { method: 'PUT', body: f }); toast(d.message); router.refresh(); } catch (er) { setErr(er.fields || {}); toast(er.message, 'err'); }
    setBusy(false);
  }
  return (
    <form onSubmit={submit} className="card space-y-4 p-6" noValidate>
      <h3 className="font-extrabold">Edit Profil & Kontak</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">Nomor WhatsApp</label><input className="input" value={f.no_whatsapp} onChange={(e) => setF({ ...f, no_whatsapp: e.target.value })} />{err.no_whatsapp && <p className="field-error">{err.no_whatsapp}</p>}</div>
        <div><label className="label">Program Studi / Bagian</label><input className="input" value={f.prodi} onChange={(e) => setF({ ...f, prodi: e.target.value })} /></div>
      </div>
      <div><label className="label">Bio Singkat</label><textarea rows={3} maxLength={300} className="input" value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} />{err.bio && <p className="field-error">{err.bio}</p>}</div>
      <p className="text-xs text-ink-mute">Nama, email, dan NIM/NIP bersumber dari verifikasi SSO/SIAKAD dan tidak dapat diubah di sini.</p>
      <button className="btn-primary" disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan Perubahan'}</button>
    </form>
  );
}

const PREFS = [['janji_cod', 'Notifikasi Janji COD', 'Push browser & SMS'], ['kurasi', 'Pemberitahuan Kurasi Admin', 'Status tayang & revisi barang'], ['pesan', 'Pesan & Penawaran Pembeli', 'Tawaran nego & chat instan'], ['poin', 'Kabar Poin Daur Ulang', 'Reward Bank Sampah Kampus']];

export function PrefsPanel({ initial }) {
  const { toast } = useToast();
  const [p, setP] = useState({ janji_cod: true, kurasi: true, pesan: true, poin: true, ...initial });
  async function toggle(k) {
    const next = { ...p, [k]: !p[k] };
    setP(next);
    try { await api('/api/notifications', { body: { action: 'prefs', prefs: next } }); toast('Preferensi disimpan.'); } catch (er) { setP(p); toast(er.message, 'err'); }
  }
  return (
    <div className="card p-5">
      <h2 className="text-lg font-extrabold text-maroon-700">Preferensi Notifikasi</h2>
      <p className="mt-1 text-xs text-ink-soft">Sesuaikan peringatan yang ingin Anda terima.</p>
      <ul className="mt-4 space-y-4">{PREFS.map(([k, t, s]) => (
        <li key={k} className="flex items-center justify-between gap-3"><div><p className="text-sm font-bold">{t}</p><p className="text-[11px] text-ink-soft">{s}</p></div>
          <button role="switch" aria-checked={p[k]} aria-label={t} onClick={() => toggle(k)} className={`relative h-6 w-11 rounded-full transition ${p[k] ? 'bg-maroon-700' : 'bg-surface-line'}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${p[k] ? 'left-[22px]' : 'left-0.5'}`} /></button></li>))}</ul>
    </div>
  );
}

export function MarkAllRead() {
  const router = useRouter();
  const { toast } = useToast();
  return <button className="btn-ghost !bg-white shadow-card" onClick={async () => { await api('/api/notifications', { body: { action: 'read_all' } }); toast('Semua notifikasi ditandai dibaca.'); router.refresh(); }}><CheckCheck className="h-4 w-4 text-maroon-600" /> Tandai Semua Sudah Dibaca</button>;
}
