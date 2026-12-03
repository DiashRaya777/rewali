import { query, queryOne, tx } from '../db';
import { ApiError } from '../api';
import { messageSchema } from '../validators';
import { rupiah } from '../format';
import { notify } from '../notify';

const FOTO = `(select file_path from item_images ii where ii.id_item = i.id_item order by urutan limit 1)`;

export async function listConversations(userId) {
  return query(
    `with m as (
        select *, case when id_pengirim = $1 then id_penerima else id_pengirim end as lawan
          from messages where id_pengirim = $1 or id_penerima = $1
     ), last as (
        select distinct on (id_item, lawan) * from m order by id_item, lawan, waktu desc
     )
     select l.id_item, l.lawan, l.isi, l.tipe, l.nominal, l.waktu, l.id_pengirim,
            u.nama, u.fakultas, u.prodi, u.angkatan,
            i.judul, i.harga, i.jenis_penawaran, i.status as item_status, i.id_user as id_pemilik, ${FOTO} as foto,
            (select count(*) from messages x where x.id_item = l.id_item and x.id_pengirim = l.lawan and x.id_penerima = $1 and not x.dibaca)::int as unread,
            (select o.status from orders o where o.id_item = l.id_item and o.id_pembeli in ($1, l.lawan) and i.id_user in ($1, l.lawan)
              order by o.id_order desc limit 1) as order_status
       from last l join users u on u.id_user = l.lawan join items i on i.id_item = l.id_item
      order by l.waktu desc`, [userId]);
}

/** Pastikan percakapan sah: salah satu pihak adalah pemilik barang. */
export async function assertThread(userId, itemId, otherId) {
  const item = await queryOne('select id_item, id_user, judul, harga, jenis_penawaran, status, id_titik_temu, boleh_nego from items where id_item = $1', [itemId]);
  if (!item) throw new ApiError(404, 'Barang tidak ditemukan.');
  if (userId === otherId) throw new ApiError(422, 'Tidak dapat mengirim pesan ke diri sendiri.');
  if (item.id_user !== userId && item.id_user !== otherId) throw new ApiError(403, 'Percakapan harus melibatkan pemilik barang.');
  const other = await queryOne("select id_user, nama, fakultas, prodi, angkatan, role, status_verifikasi from users where id_user = $1", [otherId]);
  if (!other || other.status_verifikasi !== 'verified') throw new ApiError(404, 'Pengguna tidak ditemukan.');
  return { item, other };
}

export async function getThread(user, itemId, otherId) {
  const { item, other } = await assertThread(user.id_user, itemId, otherId);
  await query('update messages set dibaca = true where id_item=$1 and id_pengirim=$2 and id_penerima=$3 and not dibaca', [itemId, otherId, user.id_user]);
  const messages = await query(
    `select id_pesan, id_pengirim, isi, tipe, nominal, waktu from messages
      where id_item = $1 and ((id_pengirim=$2 and id_penerima=$3) or (id_pengirim=$3 and id_penerima=$2)) order by waktu asc, id_pesan asc`,
    [itemId, user.id_user, otherId]);
  const sellerId = item.id_user;
  const buyerId = sellerId === user.id_user ? otherId : user.id_user;
  const order = await queryOne(
    `select o.id_order, o.kode_transaksi, o.status, o.harga_sepakat, o.waktu_temu, o.kode_pin, o.konfirmasi_penjual, o.konfirmasi_pembeli, mp.nama as titik_nama,
            exists(select 1 from reviews r where r.id_order = o.id_order and r.id_penilai = $3) as sudah_ulas
       from orders o left join meeting_points mp on mp.id_titik_temu = o.id_titik_temu
      where o.id_item = $1 and o.id_pembeli = $2 order by o.id_order desc limit 1`,
    [itemId, buyerId, user.id_user]);
  return { item, other, messages, order, sellerId };
}

export async function sendMessage(user, input) {
  const d = messageSchema.parse(input);
  const { item } = await assertThread(user.id_user, d.id_item, d.id_penerima);
  if (['dibatalkan', 'ditolak'].includes(item.status)) throw new ApiError(409, 'Barang ini sudah tidak aktif.');
  if (d.tipe === 'tawaran') {
    if (d.nominal == null) throw new ApiError(422, 'Isi nominal tawaran.', { nominal: 'Isi nominal tawaran.' });
    if (item.jenis_penawaran !== 'jual') throw new ApiError(422, 'Barang donasi tidak dapat ditawar.');
    if (item.id_user === user.id_user) throw new ApiError(422, 'Penjual tidak dapat menawar barang sendiri.');
    if (!item.boleh_nego) throw new ApiError(422, 'Penjual tidak membuka negosiasi untuk barang ini.');
    if (d.nominal > Number(item.harga)) throw new ApiError(422, `Tawaran tidak boleh melebihi harga ${rupiah(item.harga)}.`, { nominal: 'Melebihi harga jual.' });
  }
  if (d.tipe === 'deal') {
    if (item.id_user !== user.id_user) throw new ApiError(403, 'Hanya penjual yang dapat menyetujui kesepakatan harga.');
    if (d.nominal == null) throw new ApiError(422, 'Isi nominal kesepakatan.');
  }
  return tx(async ({ q, qOne }) => {
    const m = await qOne(
      'insert into messages (id_pengirim,id_penerima,id_item,isi,tipe,nominal) values ($1,$2,$3,$4,$5,$6) returning id_pesan, waktu',
      [user.id_user, d.id_penerima, d.id_item, d.isi, d.tipe, d.nominal ?? null]);
    if (d.tipe === 'deal')
      await q("update orders set harga_sepakat=$1, tgl_update=now() where id_item=$2 and id_pembeli=$3 and status='menunggu'", [d.nominal, d.id_item, d.id_penerima]);
    if (d.tipe !== 'teks')
      await notify(q, d.id_penerima, {
        tipe: 'tawaran', judul: d.tipe === 'tawaran' ? `Tawaran Baru Diterima: ${rupiah(d.nominal)}` : `Kesepakatan harga disetujui: ${rupiah(d.nominal)}`,
        isi: `${user.nama} untuk barang "${item.judul}".`, tautan: `/chat?item=${d.id_item}&with=${user.id_user}`,
      });
    return { ok: true, id_pesan: m.id_pesan, waktu: m.waktu };
  });
}

export const unreadCount = async (userId) =>
  (await queryOne('select count(*)::int as n from messages where id_penerima=$1 and not dibaca', [userId])).n;
