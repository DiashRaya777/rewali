'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { MessageSquare, X, ShieldCheck, Pencil } from 'lucide-react';
import { api } from './api-client';
import { useToast } from './Toast';
import { rupiah } from '@/lib/format';

export function Gallery({ images, title }) {
  const [i, setI] = useState(0);
  const list = images.length ? images : [{ file_path: '' }];
  return (
    <div>
      <div className="grid aspect-[4/5] place-items-center overflow-hidden rounded-2xl bg-surface-tint sm:aspect-square">
        {list[i].file_path ? <img src={list[i].file_path} alt={title} className="h-full w-full object-contain" /> : <span className="text-ink-mute">Tanpa foto</span>}
      </div>
      {list.length > 1 && (
        <div className="mt-3 flex gap-2">
          {list.map((im, n) => (
            <button key={n} onClick={() => setI(n)} aria-label={`Foto ${n + 1}`} className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${n === i ? 'border-maroon-600' : 'border-transparent'}`}><img src={im.file_path} alt="" className="h-full w-full object-cover" /></button>
          ))}
        </div>
      )}
      <p className="mt-2 text-xs text-ink-mute">Foto asli difoto langsung oleh civitas {''}pemilik barang</p>
    </div>
  );
}

export function ProductTabs({ tabs }) {
  const [a, setA] = useState(0);
  return (
    <div className="card p-6">
      <div className="flex flex-wrap gap-6 border-b border-surface-line" role="tablist">
        {tabs.map((t, n) => (
          <button key={t.label} role="tab" aria-selected={a === n} onClick={() => setA(n)} className={`-mb-px border-b-2 pb-3 text-sm font-bold ${a === n ? 'border-maroon-600 text-maroon-700' : 'border-transparent text-ink-soft'}`}>{t.label}</button>
        ))}
      </div>
      <div className="pt-5 text-sm leading-relaxed text-ink-soft" role="tabpanel">{tabs[a].content}</div>
    </div>
  );
}

export function OrderPanel({ item, titiks, meId, myOrder }) {
  const router = useRouter();
  const { toast } = useToast();
  const donasi = item.jenis_penawaran === 'donasi';
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errs, setErrs] = useState({});
  const [f, setF] = useState({ id_titik_temu: item.id_titik_temu || '', harga_tawar: item.harga, waktu_temu: '', pesan: '' });
  const own = meId === item.id_user;

  async function submit(e) {
    e.preventDefault(); setBusy(true); setErrs({});
    try {
      const body = { id_item: item.id_item, id_titik_temu: f.id_titik_temu, waktu_temu: f.waktu_temu, pesan: f.pesan };
      if (!donasi && item.boleh_nego) body.harga_tawar = f.harga_tawar;
      const d = await api('/api/orders', { body });
      toast(d.message); setOpen(false); router.refresh();
    } catch (er) { setErrs(er.fields || {}); toast(er.message, 'err'); }
    setBusy(false);
  }

  if (own) return (
    <div className="rounded-xl bg-surface-tint p-4 text-sm"><p className="font-bold">Ini barang Anda</p><p className="text-ink-soft">Status: {item.status.replace('_', ' ')}.</p>
      {['perlu_revisi', 'ditolak', 'menunggu_moderasi'].includes(item.status) && <Link href={`/unggah?edit=${item.id_item}`} className="btn-outline btn-sm mt-3"><Pencil className="h-3.5 w-3.5" /> Edit & kirim ulang</Link>}</div>
  );
  if (myOrder && ['menunggu', 'disetujui'].includes(myOrder.status)) return (
    <div className="rounded-xl border border-eco-100 bg-eco-50 p-4 text-sm text-eco-700"><p className="font-bold">{myOrder.status === 'menunggu' ? 'Pesanan Anda menunggu persetujuan penjual' : 'Pesanan disetujui!'}</p>
      <Link href="/profil?tab=transaksi" className="mt-2 inline-block font-bold underline">Lihat di Riwayat Transaksi COD</Link></div>
  );
  if (item.status !== 'tersedia') return <div className="rounded-xl bg-surface-tint p-4 text-sm font-semibold text-ink-soft">Barang ini sudah tidak tersedia.</div>;

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <button onClick={() => setOpen(true)} className="btn-primary flex-1 !py-3.5 uppercase tracking-wide">{donasi ? 'Ajukan Permohonan Hibah' : 'Ajukan COD Kampus / Beli'}</button>
        <Link href={`/chat?item=${item.id_item}&with=${item.id_user}`} className="btn-outline !py-3.5"><MessageSquare className="h-4 w-4" /> Tanya / Nego</Link>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="Form pesanan">
          <form onSubmit={submit} className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-pop" noValidate>
            <div className="flex items-start justify-between"><div><h3 className="text-lg font-extrabold">{donasi ? 'Ajukan Permohonan Hibah' : 'Ajukan COD Kampus'}</h3><p className="text-xs text-ink-soft">{item.judul}</p></div><button type="button" onClick={() => setOpen(false)} aria-label="Tutup"><X className="h-5 w-5" /></button></div>
            <div className="mt-5 space-y-4">
              {!donasi && (<div><label className="label">Harga {item.boleh_nego ? 'Tawaran (Rp)' : '(Rp)'}</label>
                <input type="number" className="input" value={f.harga_tawar} disabled={!item.boleh_nego} onChange={(e) => setF({ ...f, harga_tawar: e.target.value })} />
                <p className="mt-1 text-[11px] text-ink-mute">Harga patokan {rupiah(item.harga)}{item.boleh_nego ? ' • boleh nego' : ' • harga pas'}</p>{errs.harga_tawar && <p className="field-error">{errs.harga_tawar}</p>}</div>)}
              <div><label className="label">Titik Temu COD Resmi *</label>
                <select className="input" value={f.id_titik_temu} onChange={(e) => setF({ ...f, id_titik_temu: e.target.value })}><option value="">— Pilih titik temu —</option>{titiks.map((t) => <option key={t.id_titik_temu} value={t.id_titik_temu}>{t.nama}</option>)}</select>
                {errs.id_titik_temu && <p className="field-error">{errs.id_titik_temu}</p>}</div>
              <div><label className="label">Usulan Waktu Temu (opsional)</label><input type="datetime-local" className="input" value={f.waktu_temu} onChange={(e) => setF({ ...f, waktu_temu: e.target.value })} />{errs.waktu_temu && <p className="field-error">{errs.waktu_temu}</p>}</div>
              <div><label className="label">Pesan untuk {donasi ? 'Donatur' : 'Penjual'}</label><textarea className="input" rows={3} maxLength={300} placeholder="Assalamu'alaikum, apakah barang masih tersedia?" value={f.pesan} onChange={(e) => setF({ ...f, pesan: e.target.value })} /></div>
              <p className="flex items-start gap-2 rounded-xl bg-gold-50 p-3 text-xs text-gold-600"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" /> Pembayaran tunai saat bertemu (COD) di titik temu resmi kampus. Jangan transfer di muka.</p>
            </div>
            <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setOpen(false)} className="btn-ghost">Batal</button><button className="btn-primary" disabled={busy}>{busy ? 'Mengirim...' : 'Kirim Pengajuan'}</button></div>
          </form>
        </div>
      )}
    </>
  );
}
