'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Send, Flag, Eye, MessageSquare, CheckCircle2, MapPin, Clock, ShieldCheck, Smile, Paperclip, Zap } from 'lucide-react';
import { api } from './api-client';
import { useToast } from './Toast';
import { Avatar, Badge, Verified } from './ui';
import OrderActions from './OrderActions';
import { ReportModal } from './Modals';
import { rupiah, fmtTime, fmtDateTime, timeAgo } from '@/lib/format';

const roundTo = (n, s = 5000) => Math.max(1000, Math.round(n / s) * s);

export default function ChatClient({ meId, conversations, active, thread }) {
  const router = useRouter();
  const { toast } = useToast();
  const [tab, setTab] = useState('semua');
  const [q, setQ] = useState('');
  const [msgs, setMsgs] = useState(thread?.messages || []);
  const [order, setOrder] = useState(thread?.order || null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState(false);
  const box = useRef();

  useEffect(() => { setMsgs(thread?.messages || []); setOrder(thread?.order || null); }, [thread]);
  useEffect(() => { box.current && (box.current.scrollTop = box.current.scrollHeight); }, [msgs]);
  useEffect(() => {
    if (!active) return;
    const t = setInterval(async () => {
      try { const d = await api(`/api/chat?item=${active.item.id_item}&with=${active.other.id_user}`, { method: 'GET' }); setMsgs(d.messages); setOrder(d.order); } catch {}
    }, 6000);
    return () => clearInterval(t);
  }, [active]);

  async function send(isi, tipe = 'teks', nominal) {
    if (!isi.trim() || busy) return;
    setBusy(true);
    try {
      await api('/api/chat', { body: { id_item: active.item.id_item, id_penerima: active.other.id_user, isi, tipe, nominal } });
      const d = await api(`/api/chat?item=${active.item.id_item}&with=${active.other.id_user}`, { method: 'GET' });
      setMsgs(d.messages); setOrder(d.order); setText('');
      if (tipe !== 'teks') router.refresh();
    } catch (er) { toast(er.message, 'err'); }
    setBusy(false);
  }

  const list = conversations.filter((c) => {
    if (tab === 'nego' && !(c.jenis_penawaran === 'jual' && c.order_status !== 'disetujui')) return false;
    if (tab === 'cod' && c.order_status !== 'disetujui') return false;
    return !q || (c.nama + c.judul).toLowerCase().includes(q.toLowerCase());
  });

  const isSeller = active && active.sellerId === meId;
  const harga = active ? Number(active.item.harga) : 0;
  const lastOffer = [...msgs].reverse().find((m) => m.tipe === 'tawaran' && m.id_pengirim !== meId);
  const dealDone = msgs.some((m) => m.tipe === 'deal');

  return (
    <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
      <aside className="card flex max-h-[78vh] flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-2 p-4"><h2 className="flex items-center gap-2 font-extrabold"><span className="rounded-lg bg-maroon-100 p-1.5 text-maroon-600"><MessageSquare className="h-4 w-4" /></span> Pesan & Transaksi Masuk</h2><Badge tone="red">{conversations.length} Percakapan</Badge></div>
        <div className="px-4"><label className="relative block"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" /><input className="input !pl-9" placeholder="Cari nama civitas atau judul barang..." value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <div className="mt-3 grid grid-cols-3 rounded-xl bg-surface-tint p-1 text-xs font-bold">{[['semua', 'Semua'], ['nego', 'Negosiasi'], ['cod', 'Jadwal COD']].map(([v, l]) => <button key={v} onClick={() => setTab(v)} className={`rounded-lg py-2 ${tab === v ? 'bg-white text-maroon-700 shadow-card' : 'text-ink-soft'}`}>{l}</button>)}</div></div>
        <ul className="mt-3 flex-1 overflow-y-auto border-t border-surface-line">
          {list.length === 0 && <li className="p-6 text-center text-sm text-ink-soft">Belum ada percakapan. Mulai dengan menekan “Chat Nego” pada barang di etalase.</li>}
          {list.map((c) => {
            const on = active && active.item.id_item === c.id_item && active.other.id_user === c.lawan;
            return (
              <li key={`${c.id_item}-${c.lawan}`}><Link href={`/chat?item=${c.id_item}&with=${c.lawan}`} className={`block border-b border-surface-line px-4 py-3 ${on ? 'border-l-4 border-l-maroon-600 bg-maroon-50/60' : 'hover:bg-surface-tint'}`}>
                <div className="flex items-start gap-3"><Avatar name={c.nama} tone={on ? 'maroon' : 'soft'} /><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2"><p className="truncate text-sm font-bold">{c.nama}</p><span className="shrink-0 text-[11px] text-ink-mute">{c.waktu ? fmtTime(c.waktu) : ''}</span></div>
                  <p className="text-[11px] text-ink-soft">{c.fakultas} • {c.prodi}</p>
                  <div className="mt-1 flex flex-wrap gap-1">{c.order_status === 'disetujui' && <Badge tone="green">COD Hari Ini</Badge>}{c.jenis_penawaran === 'donasi' ? <Badge tone="purple">Donasi Gratis</Badge> : c.order_status !== 'disetujui' && <Badge tone="blue">Tawar Menawar</Badge>}{c.unread > 0 && <Badge tone="red">{c.unread} baru</Badge>}</div></div></div>
                <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-surface-line bg-white p-2 text-xs"><div className="min-w-0"><p className="truncate font-bold">{c.judul}</p><p className="truncate italic text-ink-soft">“{c.isi || 'Mulai percakapan...'}”</p></div><b className="shrink-0 text-maroon-700">{c.jenis_penawaran === 'donasi' ? 'GRATIS' : rupiah(c.harga)}</b></div>
              </Link></li>);
          })}
        </ul>
      </aside>

      <section className="card flex max-h-[78vh] min-h-[520px] flex-col overflow-hidden">
        {!active ? (
          <div className="grid flex-1 place-items-center p-10 text-center text-ink-soft"><div><MessageSquare className="mx-auto h-10 w-10 text-maroon-300" /><p className="mt-3 font-bold text-ink">Pilih percakapan</p><p className="text-sm">Pilih percakapan di sebelah kiri atau mulai dari halaman barang.</p></div></div>
        ) : (<>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-line p-4">
            <div className="flex items-center gap-3"><Avatar name={active.other.nama} size="lg" /><div><p className="flex items-center gap-2 font-extrabold">{active.other.nama} <Badge tone="green"><Verified className="h-3 w-3" /> SSO Terverifikasi</Badge></p><p className="text-xs text-ink-soft">Mahasiswa UIN Walisongo • {active.other.fakultas}{active.other.prodi ? ` • ${active.other.prodi}` : ''}</p></div></div>
            <div className="flex gap-2"><Link href={`/barang/${active.item.id_item}`} className="btn-ghost btn-sm !border !border-surface-line !bg-white"><Eye className="h-4 w-4" /> Detail Barang</Link><button onClick={() => setReport(true)} className="btn-outline btn-sm"><Flag className="h-4 w-4" /> Laporkan Kendala</button></div>
          </div>
          <div className="m-4 mb-0 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-100 bg-gold-50 p-3 text-sm">
            <div><p className="font-bold">{active.item.judul} <span className="ml-1 rounded-md border border-maroon-200 bg-white px-2 py-0.5 text-xs text-maroon-700">{active.item.jenis_penawaran === 'donasi' ? 'GRATIS' : rupiah(order?.harga_sepakat && order.status !== 'batal' ? order.harga_sepakat : harga)}</span></p>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-ink-soft">{order?.titik_nama && <span className="flex items-center gap-1 text-eco-700"><MapPin className="h-3 w-3" />{order.titik_nama}</span>}{order?.waktu_temu && <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{fmtDateTime(order.waktu_temu)}</span>}{order && <span>Status: <b>{order.status}</b></span>}{order?.kode_pin && order.status === 'disetujui' && !isSeller && <span>PIN: <b className="text-maroon-700">{order.kode_pin}</b></span>}</p></div>
            {order && <OrderActions compact peran={isSeller ? 'jual' : 'beli'} order={{ ...order, jenis_penawaran: active.item.jenis_penawaran }} />}
          </div>
          <p className="mx-auto mt-4 rounded-full bg-surface-tint px-4 py-1 text-[11px] font-semibold text-ink-soft">Sesi transaksi diamankan Sistem Kampus ReWali</p>
          <div ref={box} className="flex-1 space-y-3 overflow-y-auto px-5 py-4" aria-live="polite">
            {msgs.length === 0 && <p className="py-10 text-center text-sm text-ink-soft">Belum ada pesan. Sapa {active.other.nama} untuk memulai percakapan.</p>}
            {msgs.map((m) => {
              const mine = m.id_pengirim === meId;
              if (m.tipe === 'deal') return (
                <div key={m.id_pesan} className="mx-auto w-full max-w-sm rounded-2xl border-2 border-maroon-200 bg-white p-4 text-sm shadow-card"><div className="flex items-center justify-between"><p className="flex items-center gap-1.5 font-extrabold text-maroon-700"><CheckCircle2 className="h-4 w-4" /> Kesepakatan Harga Disetujui</p><Badge tone="green">DEAL ACC</Badge></div>
                  <div className="mt-3 rounded-xl bg-surface-tint p-3">{harga > m.nominal && <p className="text-xs text-ink-mute line-through">Harga Katalog: {rupiah(harga)}</p>}<p className="font-extrabold text-maroon-700">Disepakati: {rupiah(m.nominal)}</p>{harga > m.nominal && <span className="chip mt-1 bg-eco-50 text-eco-700">Hemat {rupiah(harga - m.nominal)} ({Math.round(((harga - m.nominal) / harga) * 100)}%)</span>}</div><p className="mt-2 text-xs text-ink-soft">{m.isi}</p></div>);
              return (
                <div key={m.id_pesan} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}><div className="max-w-[78%]">
                  <div className={`rounded-2xl px-4 py-3 text-sm ${mine ? 'bg-maroon-700 text-white' : 'border border-surface-line bg-white'}`}>
                    {m.tipe === 'tawaran' && <p className={`mb-1 text-[11px] font-extrabold ${mine ? 'text-white/80' : 'text-maroon-600'}`}>TAWARAN HARGA: {rupiah(m.nominal)}</p>}{m.isi}</div>
                  <p className={`mt-1 text-[10px] text-ink-mute ${mine ? 'text-right' : ''}`}>{fmtTime(m.waktu)}</p></div></div>);
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-surface-line px-4 py-2 text-xs"><span className="flex items-center gap-1 font-bold text-ink-mute"><Zap className="h-3 w-3" /> AKSI CEPAT:</span>
            {!isSeller && active.item.jenis_penawaran === 'jual' && active.item.boleh_nego && [roundTo(harga * 0.85), harga].filter((v, i, a) => a.indexOf(v) === i).map((v) => (
              <button key={v} disabled={busy} onClick={() => send(`Boleh saya tawar ${rupiah(v)}?`, 'tawaran', v)} className="rounded-full border border-maroon-200 bg-maroon-50 px-3 py-1.5 font-bold text-maroon-700">Tawar {rupiah(v)}</button>))}
            {isSeller && lastOffer && !dealDone && <button disabled={busy} onClick={() => send(`Deal ${rupiah(lastOffer.nominal)}, kita ketemu di titik temu resmi kampus ya.`, 'deal', lastOffer.nominal)} className="rounded-full border border-eco-100 bg-eco-50 px-3 py-1.5 font-bold text-eco-700">Setujui Tawaran {rupiah(lastOffer.nominal)}</button>}
            <button disabled={busy} onClick={() => send('Setuju, kita bertemu di titik temu resmi yang dipilih ya.')} className="rounded-full bg-surface-tint px-3 py-1.5 font-semibold text-ink-soft"><CheckCircle2 className="mr-1 inline h-3 w-3" />Setuju Titik Temu</button>
            <button onClick={() => toast('Kirim foto tambahan belum tersedia di prototype.', 'err')} className="rounded-full bg-surface-tint px-3 py-1.5 font-semibold text-ink-soft">Kirim Foto Tambahan</button></div>
          <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex items-center gap-2 border-t border-surface-line p-3">
            <span className="hidden gap-2 px-1 text-ink-mute sm:flex"><Paperclip className="h-5 w-5" /><Smile className="h-5 w-5" /></span>
            <input className="input flex-1" maxLength={1000} placeholder="Tulis pesan santun kepada rekan civitas..." value={text} onChange={(e) => setText(e.target.value)} aria-label="Tulis pesan" />
            <button className="grid h-11 w-11 place-items-center rounded-full bg-maroon-700 text-white" disabled={busy || !text.trim()} aria-label="Kirim"><Send className="h-4 w-4" /></button>
          </form>
        </>)}
      </section>
      {report && active && <ReportModal idTerlapor={active.other.id_user} idItem={active.item.id_item} namaTerlapor={active.other.nama} kode={order?.kode_transaksi} onClose={() => setReport(false)} />}
    </div>
  );
}
