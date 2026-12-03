'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, X, Star, PartyPopper } from 'lucide-react';
import { api } from './api-client';
import { useToast } from './Toast';
import { ReviewModal } from './Modals';

/** Tombol aksi pesanan sesuai peran (penjual/pembeli) dan status. Dipakai di profil & chat. */
export default function OrderActions({ order, peran, compact = false }) {
  const router = useRouter();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState(false);
  const isSeller = peran === 'jual';
  const donasi = order.jenis_penawaran === 'donasi';
  const mine = isSeller ? order.konfirmasi_penjual : order.konfirmasi_pembeli;

  async function act(action, extra = {}) {
    setBusy(true);
    try { const d = await api(`/api/orders/${order.id_order}`, { body: { action, ...extra } }); toast(d.message); router.refresh(); }
    catch (er) { toast(er.message, 'err'); }
    setBusy(false);
  }
  const sz = compact ? 'btn-sm' : '';
  return (
    <div className="flex flex-wrap items-center gap-2">
      {order.status === 'menunggu' && isSeller && (<>
        <button disabled={busy} onClick={() => act('approve')} className={`btn-primary ${sz}`}><Check className="h-4 w-4" /> {donasi ? 'Pilih Penerima' : 'Setujui'}</button>
        <button disabled={busy} onClick={() => { const a = window.prompt('Alasan menolak (opsional):', ''); if (a !== null) act('cancel', { alasan: a || undefined }); }} className={`btn-ghost ${sz}`}><X className="h-4 w-4" /> Tolak</button></>)}
      {order.status === 'menunggu' && !isSeller && <button disabled={busy} onClick={() => act('cancel', { alasan: 'Dibatalkan pembeli' })} className={`btn-ghost ${sz}`}>Batalkan Pesanan</button>}
      {order.status === 'disetujui' && (<>
        <button disabled={busy || mine} onClick={() => act('confirm')} className={`btn-primary ${sz}`}><PartyPopper className="h-4 w-4" /> {mine ? 'Menunggu pihak lain' : 'Konfirmasi Serah Terima Selesai'}</button>
        <button disabled={busy} onClick={() => { const a = window.prompt('Alasan membatalkan:', ''); if (a !== null) act('cancel', { alasan: a || undefined }); }} className={`btn-ghost ${sz}`}>Batalkan</button></>)}
      {order.status === 'selesai' && !order.sudah_ulas && <button onClick={() => setReview(true)} className={`btn-soft ${sz}`}><Star className="h-4 w-4" /> Beri Rating</button>}
      {order.status === 'selesai' && order.sudah_ulas && <span className="text-xs font-semibold text-eco-700">Ulasan terkirim ✓</span>}
      {review && <ReviewModal idOrder={order.id_order} onClose={() => setReview(false)} />}
    </div>
  );
}
