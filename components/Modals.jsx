'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, Star, ShieldCheck } from 'lucide-react';
import { api } from './api-client';
import { useToast } from './Toast';
import { REPORT_CATEGORIES } from '@/lib/constants';

function Shell({ title, sub, onClose, children, icon }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-pop">
        <div className="flex items-start justify-between gap-3 bg-surface-tint px-6 py-4">
          <div className="flex gap-3">{icon}<div><h3 className="text-lg font-extrabold text-maroon-700">{title}</h3>{sub && <p className="text-xs text-ink-soft">{sub}</p>}</div></div>
          <button onClick={onClose} aria-label="Tutup" className="rounded-lg bg-white p-1.5"><X className="h-4 w-4" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ReviewModal({ idOrder, onClose }) {
  const router = useRouter();
  const { toast } = useToast();
  const [rating, setRating] = useState(5);
  const [komentar, setKomentar] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true);
    try { const d = await api('/api/reviews', { body: { id_order: idOrder, rating, komentar } }); toast(d.message); onClose(); router.refresh(); }
    catch (er) { toast(er.message, 'err'); setBusy(false); }
  }
  return (
    <Shell title="Beri Rating & Ulasan" sub="Ulasan membangun reputasi civitas yang tepercaya." onClose={onClose}>
      <form onSubmit={submit} className="space-y-4 p-6">
        <div className="flex justify-center gap-1" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} role="radio" aria-checked={rating === n} aria-label={`${n} bintang`} onClick={() => setRating(n)}><Star className={`h-9 w-9 ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-surface-line'}`} /></button>)}
        </div>
        <div><label className="label">Komentar (opsional)</label><textarea rows={3} maxLength={500} className="input" placeholder="Ceritakan pengalaman transaksi Anda..." value={komentar} onChange={(e) => setKomentar(e.target.value)} /></div>
        <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Batal</button><button className="btn-primary" disabled={busy}>{busy ? 'Menyimpan...' : 'Kirim Ulasan'}</button></div>
      </form>
    </Shell>
  );
}

export function ReportModal({ idTerlapor, idItem, namaTerlapor, kode, onClose }) {
  const { toast } = useToast();
  const [kategori, setKategori] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setErr('');
    try { const d = await api('/api/reports', { body: { id_terlapor: idTerlapor, id_item: idItem, kategori, deskripsi } }); toast(d.message); onClose(); }
    catch (er) { setErr(er.fields?.kategori || er.message); setBusy(false); }
  }
  return (
    <Shell title="Laporkan Kendala Transaksi COD" sub={`${kode ? `ID Transaksi: ${kode} • ` : ''}Terlapor: ${namaTerlapor}`} onClose={onClose} icon={<span className="grid h-11 w-11 place-items-center rounded-xl bg-maroon-100 text-maroon-600"><ShieldCheck className="h-5 w-5" /></span>}>
      <form onSubmit={submit} className="space-y-4 p-6">
        <div className="rounded-xl bg-surface-tint p-3 text-xs text-ink-soft"><b className="text-ink">Perlindungan Civitas Akademika UIN Walisongo</b><br />Laporan Anda direkam terpusat dengan autentikasi SSO. Penipuan, ingkar janji (ghosting), dan transaksi tidak beretika akan berdampak pada penangguhan akses akun pihak terlapor.</div>
        <fieldset><legend className="label">Pilih Kategori Kendala *</legend>
          <div className="space-y-2">{Object.entries(REPORT_CATEGORIES).map(([k, c]) => (
            <label key={k} className={`block cursor-pointer rounded-xl border-2 p-3 ${kategori === k ? 'border-maroon-600 bg-maroon-50' : 'border-transparent bg-surface-tint'}`}>
              <span className="flex items-start gap-2.5"><input type="radio" name="kategori" className="mt-1 accent-maroon-600" checked={kategori === k} onChange={() => setKategori(k)} /><span><span className="block text-sm font-bold">{c.label}</span><span className="block text-xs text-ink-soft">{c.desc}</span></span></span></label>))}</div></fieldset>
        <div><label className="label">Keterangan tambahan (opsional)</label><textarea rows={2} maxLength={500} className="input" value={deskripsi} onChange={(e) => setDeskripsi(e.target.value)} /></div>
        {err && <p className="field-error" role="alert">{err}</p>}
        <div className="flex items-center justify-between gap-3"><p className="text-[11px] text-ink-mute">Laporan direkam terpusat & ditinjau Dewan Mediasi ≤ 24 jam.</p>
          <div className="flex gap-2"><button type="button" className="btn-outline" onClick={onClose}>Batal</button><button className="btn-dark" disabled={busy}>{busy ? 'Mengirim...' : 'Kirim Laporan'}</button></div></div>
      </form>
    </Shell>
  );
}
