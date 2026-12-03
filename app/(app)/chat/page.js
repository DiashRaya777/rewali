import { getCurrentUser } from '@/lib/auth';
import { listConversations, getThread } from '@/lib/services/chat';
import { queryOne } from '@/lib/db';
import ChatClient from '@/components/ChatClient';
import { ShieldCheck } from 'lucide-react';

export const metadata = { title: 'Pesan & COD — ReWali' };

export default async function ChatPage({ searchParams }) {
  const user = await getCurrentUser();
  let conversations = await listConversations(user.id_user);
  let itemId = Number(searchParams.item) || null;
  let withId = Number(searchParams.with) || null;
  if (!itemId && conversations[0]) { itemId = conversations[0].id_item; withId = conversations[0].lawan; }

  let thread = null;
  let active = null;
  if (itemId && withId) {
    try {
      thread = await getThread(user, itemId, withId);
      active = { item: thread.item, other: thread.other, sellerId: thread.sellerId };
      if (!conversations.some((c) => c.id_item === itemId && c.lawan === withId)) {
        const it = await queryOne('select harga, jenis_penawaran, judul from items where id_item=$1', [itemId]);
        conversations = [{ id_item: itemId, lawan: withId, isi: '', waktu: null, nama: thread.other.nama, fakultas: thread.other.fakultas, prodi: thread.other.prodi, judul: it.judul, harga: it.harga, jenis_penawaran: it.jenis_penawaran, unread: 0, order_status: null }, ...conversations];
      }
    } catch { thread = null; active = null; }
  }
  return (
    <main className="mx-auto max-w-7xl space-y-5 px-5 py-6">
      <ChatClient meId={user.id_user} conversations={JSON.parse(JSON.stringify(conversations))} active={active && JSON.parse(JSON.stringify(active))} thread={thread && JSON.parse(JSON.stringify({ messages: thread.messages, order: thread.order }))} />
      <div className="card flex items-start gap-3 p-4 text-sm"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-eco-600" /><p><b>Transaksi COD Resmi Terproteksi SSO Civitas Kampus:</b> <span className="text-ink-soft">Pemberlakuan SOP area publik aman (Gazebo FDK, Kantin Kampus 3, Halte) demi kenyamanan warga UIN Walisongo.</span></p></div>
    </main>
  );
}
