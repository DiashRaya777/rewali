'use client';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Package, Boxes, Cpu, Camera, Send, Truck, MapPin, Gift } from 'lucide-react';
import { api, compressImage } from './api-client';
import { useToast } from './Toast';
import { RECYCLE_TYPES } from '@/lib/constants';

const ICONS = { kertas: BookOpen, plastik_pet: Package, kardus: Boxes, ewaste: Cpu };

export function RecycleForm({ points }) {
  const router = useRouter();
  const { toast } = useToast();
  const input = useRef();
  const [f, setF] = useState({ jenis_limbah: 'kertas', estimasi_berat: '', id_titik: points[0]?.id_titik || '', metode_serah: 'antar', catatan: '', setuju_aman: false });
  const [foto, setFoto] = useState(null);
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const type = RECYCLE_TYPES[f.jenis_limbah];
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  async function pick(file) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setErrs((e) => ({ ...e, foto: 'Format foto harus JPG, PNG, atau WEBP.' })); return; }
    if (file.size > 5 * 1024 * 1024) { setErrs((e) => ({ ...e, foto: 'Ukuran foto maksimal 5 MB.' })); return; }
    const c = await compressImage(file);
    setFoto({ file: c, url: URL.createObjectURL(c) }); setErrs((e) => ({ ...e, foto: undefined }));
  }
  async function submit(e) {
    e.preventDefault(); setBusy(true); setErrs({});
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v === true ? 'true' : v === false ? 'false' : v));
    if (foto) fd.append('foto', foto.file);
    try { const d = await api('/api/recycle', { form: fd }); toast(d.message); setFoto(null); setF({ ...f, estimasi_berat: '', catatan: '', setuju_aman: false }); router.refresh(); }
    catch (er) { setErrs(er.fields || {}); toast(er.message, 'err'); }
    setBusy(false);
  }
  const E = ({ k }) => (errs[k] ? <p className="field-error" role="alert">{errs[k]}</p> : null);

  return (
    <form onSubmit={submit} className="card space-y-6 p-6" noValidate>
      <div><h2 className="text-lg font-extrabold text-maroon-700">Formulir Pengajuan Daur Ulang Baru</h2><p className="text-xs text-ink-soft">Lengkapi data timbunan sampah yang akan disalurkan ke Bank Sampah UIN Walisongo</p></div>
      <div><p className="label">1. Jenis Limbah / Sampah Kampus *</p>
        <div className="grid gap-3 sm:grid-cols-2" role="radiogroup">{Object.entries(RECYCLE_TYPES).map(([k, t]) => { const I = ICONS[k]; return (
          <button type="button" key={k} role="radio" aria-checked={f.jenis_limbah === k} onClick={() => set('jenis_limbah', k)} className={`flex items-center gap-3 rounded-xl border-2 p-3 text-left ${f.jenis_limbah === k ? 'border-maroon-600 bg-maroon-50' : 'border-surface-line bg-surface-tint/50'}`}>
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-maroon-100 text-maroon-600"><I className="h-5 w-5" /></span><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2 text-sm font-bold">{t.label}<span className="chip bg-maroon-100 text-maroon-700">{t.pts}</span></span><span className="block truncate text-[11px] text-ink-soft">{t.hint}</span></span></button>); })}</div><E k="jenis_limbah" /></div>
      <div className="grid gap-4 sm:grid-cols-[1fr_1.4fr]">
        <div><label htmlFor="berat" className="label">2. Estimasi {type.unit === 'kg' ? 'Berat (Kg)' : 'Jumlah (Unit)'} *</label><div className="flex"><input id="berat" type="number" min="0" step={type.unit === 'kg' ? '0.5' : '1'} className="input rounded-r-none" placeholder="15" value={f.estimasi_berat} onChange={(e) => set('estimasi_berat', e.target.value)} /><span className="grid place-items-center rounded-r-xl border border-l-0 border-surface-line bg-surface-tint px-4 text-sm font-bold">{type.unit === 'kg' ? 'Kg' : 'Unit'}</span></div><p className="mt-1 text-[11px] text-ink-mute">Timbangan resmi dikalibrasi di pos mitra.</p><E k="estimasi_berat" /></div>
        <div><label htmlFor="cat" className="label">Catatan / Keterangan Isi Limbah</label><input id="cat" className="input" maxLength={200} placeholder="Draf skripsi & modul Fisika semester lalu" value={f.catatan} onChange={(e) => set('catatan', e.target.value)} /><p className="mt-1 text-[11px] text-ink-mute">Opsional untuk mempermudah identifikasi petugas.</p></div>
      </div>
      <div><p className="label">3. Foto Tumpukan Limbah Daur Ulang *</p>
        <button type="button" onClick={() => input.current.click()} className="grid w-full place-items-center rounded-2xl border-2 border-dashed border-maroon-200 bg-maroon-50/50 py-6 text-center">{foto ? <img src={foto.url} alt="Foto limbah" className="h-28 rounded-lg object-cover" /> : <><Camera className="h-7 w-7 text-maroon-500" /><span className="mt-1 text-sm font-bold text-maroon-700">Klik untuk Unggah atau Tarik Foto</span><span className="text-xs text-ink-soft">Format JPG, PNG, atau WEBP (Maks. 5 MB).</span></>}</button>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pick(e.target.files[0])} /><E k="foto" /></div>
      <div><p className="label">4. Metode Penyerahan Limbah *</p>
        <div className="grid gap-3 sm:grid-cols-2" role="radiogroup">
          {[['antar', MapPin, 'Antar Mandiri ke Drop Point Mitra', 'Bawa langsung ke titik drop terdekat saat jam kerja perkuliahan.'], ['jemput', Truck, 'Jemput oleh Tim Bank Sampah (>10 Kg)', 'Khusus volume >10 Kg atau area asrama/fakultas Kampus 3.']].map(([v, I, t, d]) => (
            <button type="button" key={v} role="radio" aria-checked={f.metode_serah === v} onClick={() => set('metode_serah', v)} className={`flex gap-3 rounded-xl border-2 p-3 text-left ${f.metode_serah === v ? 'border-maroon-600 bg-maroon-50' : 'border-surface-line bg-surface-tint/50'}`}><I className="mt-0.5 h-5 w-5 text-maroon-600" /><span><span className="block text-sm font-bold">{t}</span><span className="text-[11px] text-ink-soft">{d}</span></span></button>))}</div><E k="metode_serah" /></div>
      <div><p className="label">5. Lokasi Drop Point Terdekat UIN Walisongo *</p>
        <div className="space-y-2" role="radiogroup">{points.map((p) => (
          <button type="button" key={p.id_titik} role="radio" aria-checked={Number(f.id_titik) === p.id_titik} onClick={() => set('id_titik', p.id_titik)} className={`flex w-full items-start justify-between gap-3 rounded-xl border-2 p-3 text-left ${Number(f.id_titik) === p.id_titik ? 'border-maroon-600 bg-maroon-50' : 'border-surface-line bg-surface-tint/50'}`}>
            <span><span className="block text-sm font-bold">{p.nama_titik}</span><span className="text-[11px] text-ink-soft">{p.lokasi}</span></span><span className="chip shrink-0 bg-gold-50 text-gold-600">{p.jam_operasional.split(',').pop().trim()}</span></button>))}</div><E k="id_titik" /></div>
      <label className="flex items-start gap-2 rounded-xl bg-surface-tint p-3 text-xs text-ink-soft"><input type="checkbox" className="mt-0.5 accent-maroon-600" checked={f.setuju_aman} onChange={(e) => set('setuju_aman', e.target.checked)} /> Saya menyatakan dengan amanah bahwa limbah daur ulang bebas dari sampah organik basah, pecahan kaca tajam tanpa pelindung, dan limbah B3 berbahaya.</label><E k="setuju_aman" />
      <div className="flex items-center justify-between gap-3"><p className="text-xs font-semibold text-maroon-700">Poin dikreditkan otomatis pasca verifikasi</p><button className="btn-dark !px-6 !py-3" disabled={busy}><Send className="h-4 w-4" /> {busy ? 'Mengirim...' : 'Kirim Pengajuan Daur Ulang'}</button></div>
    </form>
  );
}

export function RedeemButton({ saldo }) {
  const router = useRouter();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  async function redeem() {
    const max = Math.floor(saldo / 100) * 100;
    if (max < 100) { toast('Saldo belum cukup. Minimal penukaran 100 poin.', 'err'); return; }
    const v = window.prompt(`Tukar berapa poin? (kelipatan 100, maks ${max}). 1 poin = Rp 100`, String(max));
    if (!v) return;
    setBusy(true);
    try { const d = await api('/api/recycle/redeem', { body: { poin: Number(v) } }); toast(d.message); router.refresh(); } catch (er) { toast(er.message, 'err'); }
    setBusy(false);
  }
  return <button onClick={redeem} disabled={busy} className="btn-dark btn-sm"><Gift className="h-3.5 w-3.5" /> Tukar Kupon Kantin</button>;
}
