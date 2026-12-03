'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, X, FilePen, Scale, PackageCheck, Ban, Snowflake, Siren, Megaphone, RotateCcw, CheckCircle2, Search } from 'lucide-react';
import { api } from './api-client';
import { useToast } from './Toast';

function PromptModal({ title, label, type = 'textarea', placeholder, confirm = 'Kirim', onClose, onSubmit, defaultValue = '' }) {
  const [v, setV] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label={title}>
      <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); const ok = await onSubmit(v); if (!ok) setBusy(false); }} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-pop">
        <h3 className="text-lg font-extrabold">{title}</h3>
        <label className="label mt-4">{label}</label>
        {type === 'textarea' ? <textarea autoFocus rows={3} className="input" placeholder={placeholder} value={v} onChange={(e) => setV(e.target.value)} /> : <input autoFocus type={type} step="0.1" min="0" className="input" placeholder={placeholder} value={v} onChange={(e) => setV(e.target.value)} />}
        <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={onClose} className="btn-ghost">Batal</button><button className="btn-primary" disabled={busy}>{busy ? 'Memproses...' : confirm}</button></div>
      </form>
    </div>
  );
}

function useAct() {
  const router = useRouter();
  const { toast } = useToast();
  return async (url, body) => {
    try { const d = await api(url, { body }); toast(d.message); router.refresh(); return true; }
    catch (er) { toast(er.message, 'err'); return false; }
  };
}

export function ModerationActions({ id }) {
  const act = useAct();
  const [m, setM] = useState(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <div className="grid grid-cols-2 gap-1.5 border-t border-surface-line p-3">
        <button disabled={busy} onClick={async () => { setBusy(true); await act(`/api/admin/items/${id}`, { decision: 'acc' }); setBusy(false); }} className="btn-primary btn-sm col-span-2"><Check className="h-3.5 w-3.5" /> ACC & Terbitkan</button>
        <button onClick={() => setM('revisi')} className="btn-ghost btn-sm" title="Minta revisi"><FilePen className="h-3.5 w-3.5" /> Revisi</button>
        <button onClick={() => setM('tolak')} className="btn-ghost btn-sm" title="Tolak"><X className="h-3.5 w-3.5" /> Tolak</button>
      </div>
      {m && <PromptModal title={m === 'revisi' ? 'Minta Revisi Unggahan' : 'Tolak Unggahan'} label="Catatan untuk pengunggah *" placeholder={m === 'revisi' ? 'Contoh: Foto label tag buram, mohon unggah ulang.' : 'Contoh: Pelanggaran Kode Etik Akademik — dilarang memperjualbelikan karya tugas akhir.'} confirm={m === 'revisi' ? 'Kirim Permintaan Revisi' : 'Tolak Unggahan'} onClose={() => setM(null)} onSubmit={async (v) => { const ok = await act(`/api/admin/items/${id}`, { decision: m, catatan: v }); if (ok) setM(null); return ok; }} />}
    </>
  );
}

export function RecycleActions({ s, unit }) {
  const act = useAct();
  const [m, setM] = useState(null);
  const url = `/api/recycle/${s.id_setor}`;
  return (
    <div className="flex flex-wrap justify-end gap-2">
      {s.status === 'diajukan' && <><button onClick={() => setM('reject')} className="btn-ghost btn-sm"><Ban className="h-3.5 w-3.5" /> Tolak Limbah Non-Organik</button><button onClick={() => act(url, { action: 'accept' })} className="btn-primary btn-sm"><PackageCheck className="h-3.5 w-3.5" /> Konfirmasi Penerimaan Barang</button></>}
      {['diterima', 'diproses'].includes(s.status) && <button onClick={() => setM('weigh')} className="btn-ghost btn-sm"><Scale className="h-3.5 w-3.5" /> Timbang & Masukkan Bobot</button>}
      {s.status === 'diproses' && s.berat_aktual && <button onClick={() => act(url, { action: 'complete' })} className="btn-primary btn-sm"><CheckCircle2 className="h-3.5 w-3.5" /> Selesaikan & Beri Poin</button>}
      {['diterima', 'diproses'].includes(s.status) && <button onClick={() => setM('reject')} className="btn-ghost btn-sm"><Ban className="h-3.5 w-3.5" /> Tolak</button>}
      {m === 'weigh' && <PromptModal title="Timbang & Masukkan Bobot" label={`Berat aktual (${unit === 'kg' ? 'Kg' : 'Unit'}) *`} type="number" placeholder="12.5" defaultValue={s.berat_aktual || ''} confirm="Simpan Bobot" onClose={() => setM(null)} onSubmit={async (v) => { const ok = await act(url, { action: 'weigh', berat: Number(v) }); if (ok) setM(null); return ok; }} />}
      {m === 'reject' && <PromptModal title="Tolak Pengajuan" label="Alasan penolakan *" placeholder="Contoh: Limbah bercampur sampah organik basah." confirm="Tolak Pengajuan" onClose={() => setM(null)} onSubmit={async (v) => { const ok = await act(url, { action: 'reject', alasan: v }); if (ok) setM(null); return ok; }} />}
    </div>
  );
}

export function ReportActions({ r }) {
  const act = useAct();
  const [m, setM] = useState(false);
  const url = `/api/admin/reports/${r.id_laporan}`;
  const frozen = r.terlapor_status && r.terlapor_status !== 'aktif';
  return (
    <div className="flex flex-wrap gap-2">
      {r.status === 'baru' && <button onClick={() => act(url, { action: 'investigasi' })} className="btn-ghost btn-sm"><Search className="h-3.5 w-3.5" /> Mulai Investigasi</button>}
      {r.id_terlapor && <button onClick={() => act(url, { action: 'peringatan' })} className="btn-ghost btn-sm"><Megaphone className="h-3.5 w-3.5" /> Kirim Peringatan Sistem</button>}
      {r.id_terlapor && !frozen && <button onClick={() => window.confirm('Bekukan sementara akun terlapor?') && act(url, { action: 'bekukan' })} className="btn-soft btn-sm"><Snowflake className="h-3.5 w-3.5" /> Bekukan Akun Sementara</button>}
      {r.id_terlapor && !frozen && <button onClick={() => window.confirm('Blokir PERMANEN akun terlapor?') && act(url, { action: 'blokir' })} className="btn-dark btn-sm"><Siren className="h-3.5 w-3.5" /> Banned Akun Permanen</button>}
      {frozen && <button onClick={() => act(url, { action: 'pulihkan' })} className="btn-ghost btn-sm"><RotateCcw className="h-3.5 w-3.5" /> Pulihkan Akun</button>}
      <button onClick={() => setM(true)} className="btn-primary btn-sm"><CheckCircle2 className="h-3.5 w-3.5" /> Selesaikan Kasus</button>
      {m && <PromptModal title={`Selesaikan ${r.kode_laporan}`} label="Ringkasan tindak lanjut *" placeholder="Contoh: Terlapor diberi peringatan; dana COD dikembalikan." confirm="Selesaikan Kasus" onClose={() => setM(false)} onSubmit={async (v) => { const ok = await act(url, { action: 'selesai', tindakan: v }); if (ok) setM(false); return ok; }} />}
    </div>
  );
}

export function VerifyActions({ id }) {
  const act = useAct();
  const [m, setM] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex gap-2">
      <button onClick={() => setM(true)} className="btn-ghost btn-sm">Tolak</button>
      <button disabled={busy} onClick={async () => { setBusy(true); await act(`/api/admin/users/${id}`, { decision: 'approve' }); setBusy(false); }} className="btn-primary btn-sm"><Check className="h-3.5 w-3.5" /> Setujui & Aktifkan SSO</button>
      {m && <PromptModal title="Tolak Pendaftaran" label="Alasan penolakan (opsional)" placeholder="Contoh: Foto KTM tidak terbaca." confirm="Tolak Pendaftaran" onClose={() => setM(false)} onSubmit={async (v) => { const ok = await act(`/api/admin/users/${id}`, { decision: 'reject', catatan: v }); if (ok) setM(false); return ok; }} />}
    </div>
  );
}
